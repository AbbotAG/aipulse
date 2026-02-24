import { ArticleBrand, ArticleSector } from '@/types/article';

const BRAND_SIGNALS: Record<Exclude<ArticleBrand, 'other'>, string[]> = {
  claude: [
    'claude', 'anthropic', 'claude 3', 'claude opus', 'claude sonnet',
    'claude haiku', 'claude 4', 'claude-3', 'claude-4',
  ],
  openai: [
    'openai', 'open ai', 'chatgpt', 'chat gpt', 'gpt-4', 'gpt-5',
    'gpt4', 'gpt5', 'dall-e', 'sora', 'whisper', 'o1', 'o3', 'o4',
    'sam altman',
  ],
  gemini: [
    'gemini', 'bard', 'google ai studio', 'vertex ai', 'palm',
    'google deepmind', 'google gemini', 'gemini pro', 'gemini ultra',
    'gemini flash', 'sundar pichai',
  ],
  minimax: [
    // English spellings
    'minimax', 'hailuo', 'abab', 'minimax ai', 'mini max',
    // Chinese
    '海螺ai', '海螺', 'minimax文字模型', 'minimax语音',
    // International coverage keywords
    'hailuo video', 'hailuo ai',
  ],
  zhipu: [
    // English
    'zhipu', 'glm', 'chatglm', 'cogvideo', 'cogview', 'zhipuai',
    'zhipu ai', 'zhipu technology',
    // Chinese (will match if article is already Chinese or partially translated)
    '智谱', '智谱ai', '智谱清言', 'glm-4', 'glm4', 'cogagent',
    // News coverage terms
    'zhipu apologize', 'zhipu apolog',
  ],
};

const SECTOR_SIGNALS: Record<Exclude<ArticleSector, 'general-supply'>, string[]> = {
  chip: [
    'nvidia', 'amd', 'tsmc', 'intel', 'semiconductor', 'gpu', 'chip', 'chips',
    'h100', 'h200', 'a100', 'blackwell', 'hopper', 'arm holdings', 'qualcomm',
    'broadcom', 'micron', 'asml', 'wafer', 'fab', 'foundry', 'npu', 'tpu',
    'gb200', 'gb300', 'rubin', 'gaudi',
    // Chinese
    '芯片', '半导体', '英伟达', '算力芯片',
  ],
  compute: [
    'cloud compute', 'tpu', 'aws', 'amazon web services', 'azure ai',
    'google cloud', 'compute cluster', 'inference cost', 'training compute',
    'flop', 'gpu cluster', 'hyperscale', 'cloud infrastructure',
    'gpu instance', 'spot instance', 'ai compute',
    // Chinese
    '算力', '云计算', '训练算力',
  ],
  datacenter: [
    'data center', 'datacenter', 'data centre', 'hyperscaler', 'colocation',
    'server farm', 'cooling', 'liquid cooling', 'power consumption', 'megawatt',
    'gigawatt', 'rack', 'colo', 'ai campus', 'data hall',
    // Chinese
    '数据中心', '机房', '能耗',
  ],
  infrastructure: [
    'ai infrastructure', 'networking', 'nvlink', 'infiniband', 'interconnect',
    'high-bandwidth memory', 'hbm', 'bandwidth', 'latency', 'throughput',
    'fiber optic', 'optical network', 'roce',
    // Chinese
    'ai基础设施', '互联网络',
  ],
  investment: [
    'funding', 'valuation', 'ipo', 'billion', 'venture capital', 'series a',
    'series b', 'series c', 'raise', 'investor', 'startup', 'unicorn',
    'acquisition', 'merger', 'spac', 'private equity', 'million round',
    // Chinese
    '融资', '投资', '估值', '上市', '亿元',
  ],
};

export function classifyBrand(
  text: string,
  originalText?: string
): ArticleBrand | undefined {
  // Check both translated text and original (pre-translation) text
  const haystack = `${text} ${originalText ?? ''}`.toLowerCase();
  for (const [brand, signals] of Object.entries(BRAND_SIGNALS) as [
    Exclude<ArticleBrand, 'other'>,
    string[],
  ][]) {
    if (signals.some((s) => haystack.includes(s.toLowerCase()))) return brand;
  }
  return undefined;
}

export function classifySector(
  text: string,
  originalText?: string
): { sector?: ArticleSector; isSupplyChain: boolean } {
  const haystack = `${text} ${originalText ?? ''}`.toLowerCase();
  for (const [sector, signals] of Object.entries(SECTOR_SIGNALS) as [
    Exclude<ArticleSector, 'general-supply'>,
    string[],
  ][]) {
    if (signals.some((s) => haystack.includes(s.toLowerCase()))) {
      return { sector, isSupplyChain: true };
    }
  }
  return { isSupplyChain: false };
}
