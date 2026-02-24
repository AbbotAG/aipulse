import { NextRequest, NextResponse } from 'next/server';
import { fileCacheGet, fileCacheSet } from '@/lib/cache/fileCache';
import { memCache } from '@/lib/cache/memoryCache';

const INSIGHT_TTL_MEM = 6 * 60 * 60;
const INSIGHT_TTL_FILE = 7 * 24 * 60 * 60;

/** A single insight dimension — label and analysis text are both Claude-generated */
export interface InsightItem {
  label: string; // e.g. "监管风险", "开发者生态", "人才争夺"
  text: string;  // 1–2 sentence analysis
}

export type InsightResult = InsightItem[];

const SYSTEM_PROMPT = `你是一位资深 AI 产业观察家，思维独立、见解深刻。

用户会给你一则 AI 新闻的标题和摘要。你的任务是：
1. 自主判断这则新闻最值得深度解读的 2-5 个维度（不要套用固定模板）
2. 为每个维度起一个 2-4 字的精准标签，直接反映该维度的核心议题
3. 针对每个维度，用 1-2 句话（20-60 字）给出有洞见的分析

维度选取原则：
- 从新闻本身出发，提炼真正有价值的解读角度
- 可以是：竞争格局、监管走向、开发者影响、供应链传导、用户心理、人才流动、地缘政治、商业模式颠覆、伦理争议、投资逻辑……任何你认为重要的角度
- 避免面面俱到，只选真正与此新闻强相关的维度
- 避免套路化表达，要有具体判断而非泛泛而谈

输出格式（严格 JSON 数组，不含任何其他文字）：
[{"label":"标签","text":"分析内容"},{"label":"标签","text":"分析内容"}]`;

export async function POST(request: NextRequest) {
  let body: { articleId?: string; title?: string; summary?: string; category?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { articleId, title, summary, category } = body;
  if (!articleId || !title) {
    return NextResponse.json({ error: 'articleId and title required' }, { status: 400 });
  }

  const cacheKey = `insight_v3:${articleId}`;
  const cached =
    memCache.get<InsightResult>(cacheKey) ??
    (await fileCacheGet<InsightResult>(cacheKey));
  if (cached) {
    return NextResponse.json({ insight: cached, fromCache: true });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    const insight = generateFallbackInsight(title, summary ?? '', category ?? 'general');
    return NextResponse.json({ insight, fromCache: false, fallback: true });
  }

  try {
    const Anthropic = (await import('@anthropic-ai/sdk')).default;
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const message = await client.messages.create({
      model: process.env.CLAUDE_MODEL ?? 'claude-haiku-4-5-20251001',
      max_tokens: 500,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `标题：${title}\n摘要：${summary?.slice(0, 500) ?? '（无摘要）'}\n分类：${category ?? 'general'}`,
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== 'text') throw new Error('unexpected response type');

    // Strip accidental markdown fences
    const raw = content.text.trim().replace(/^```json?\n?/, '').replace(/\n?```$/, '');
    const parsed = JSON.parse(raw) as InsightResult;

    // Validate: must be a non-empty array with label+text string fields
    if (!Array.isArray(parsed) || parsed.length === 0) throw new Error('invalid shape');
    const validated: InsightResult = parsed
      .filter((item) => typeof item.label === 'string' && typeof item.text === 'string')
      .slice(0, 6); // cap at 6 dimensions
    if (validated.length === 0) throw new Error('no valid items');

    memCache.set(cacheKey, validated, INSIGHT_TTL_MEM);
    await fileCacheSet(cacheKey, validated, INSIGHT_TTL_FILE);

    return NextResponse.json({ insight: validated, fromCache: false });
  } catch (err) {
    console.error('[Insight] Error:', (err as Error).message?.slice(0, 120));
    const insight = generateFallbackInsight(title, summary ?? '', category ?? 'general');
    return NextResponse.json({ insight, fromCache: false, fallback: true });
  }
}

/** Rule-based fallback returning InsightResult shape */
function generateFallbackInsight(
  title: string,
  summary: string,
  category: string
): InsightResult {
  const text = `${title} ${summary}`.toLowerCase();

  if (category === 'research-paper' || text.includes('arxiv')) {
    return [
      { label: '学术影响', text: '若方法得到复现与验证，将成为后续研究的参照基准，推动领域内技术路线收敛。' },
      { label: '开源生态', text: '开源实现的出现将大幅降低同类能力的工程门槛，加速学术成果向产品转化的周期。' },
      { label: '商业转化', text: '企业研究院和初创团队可评估将此成果嵌入垂直场景的可行性，识别差异化机会窗口。' },
    ];
  }
  if (text.includes('openai') || text.includes('gpt') || text.includes('chatgpt')) {
    return [
      { label: '竞争格局', text: 'OpenAI 的每次动态都会重新校准整个 LLM 市场的预期，竞争对手需重新审视产品路线图优先级。' },
      { label: 'API 生态', text: '依赖 OpenAI 接口的开发者和企业需评估接口变更、成本波动对现有系统的影响范围。' },
      { label: '用户迁移', text: '功能差距的变化可能触发 B 端客户重新比价，对于 Anthropic、Google 是切入的时机窗口。' },
    ];
  }
  if (text.includes('anthropic') || text.includes('claude')) {
    return [
      { label: '安全赛道', text: 'Anthropic 的进展强化了"安全优先"叙事的商业价值，对监管敏感行业的企业客户吸引力上升。' },
      { label: '竞争压力', text: '头部模型能力的缩小将倒逼 OpenAI 加快迭代节奏，行业整体技术演进速度有望提速。' },
      { label: '资本信号', text: '估值和融资动向反映资本对长周期 AI 安全研究的耐心，影响同类方向的募资环境。' },
    ];
  }
  if (text.includes('nvidia') || text.includes('gpu') || text.includes('chip') || text.includes('semiconductor')) {
    return [
      { label: '算力供给', text: '芯片供需变化直接决定大模型训练的可及性，短期内将影响初创公司与大厂的算力成本差距。' },
      { label: '供应链传导', text: '上游硬件价格波动将在 3-6 个月内传导至云厂商定价，最终影响 AI 应用的推理成本。' },
      { label: '地缘因素', text: '半导体出口管制的持续演变正在重塑全球 AI 算力版图，值得关注国产替代方案的进展节奏。' },
    ];
  }
  if (text.includes('fund') || text.includes('billion') || text.includes('invest') || text.includes('融资')) {
    return [
      { label: '投资逻辑', text: '大额融资背后的 LP 结构和投资方身份往往比金额更能揭示资本对赛道的长期判断方向。' },
      { label: '人才虹吸', text: '充裕资金将显著提升该公司的招聘竞争力，可能加速顶尖研究人才从学术界和大厂的流动。' },
      { label: '估值传导', text: '头部项目的高估值会重新校准同赛道其他公司的融资预期，中游玩家有望受益于整体溢价上升。' },
    ];
  }
  // Default
  return [
    { label: '行业走向', text: '此动态折射出当前 AI 产业的核心矛盾与竞争重心，是判断下一阶段格局演变的重要参照。' },
    { label: '企业决策', text: '相关企业需重新评估现有路线图与资源配置，识别因此动态而打开或关闭的机会窗口。' },
  ];
}
