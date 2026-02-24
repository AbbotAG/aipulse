import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { fileCacheGet, fileCacheSet } from '@/lib/cache/fileCache';
import { translateToZh } from '@/lib/translation/translate';

const CONTENT_TTL = 7 * 24 * 60 * 60; // 7 days
const MAX_CHARS = 10000;
const MAX_PARA_CHARS = 1000;

const CONTENT_SELECTORS = [
  'article',
  'main',
  '[role="main"]',
  '.post-content',
  '.article-body',
  '.entry-content',
  '.content',
  '.article-text',
  '.story-body',
  '.post-body',
  '.article__body',
  '.article-content',
  '.post__content',
];

const STRIP_SELECTORS = [
  'nav', 'header', 'footer', 'script', 'style', 'aside',
  '.ad', '.ads', '.sidebar', '.related', '.comments', '.share',
  '.social', '.newsletter', '.subscribe', '.cookie-banner',
  '[class*="ad-"]', '[id*="sidebar"]', '[class*="promo"]',
];

function cacheKey(url: string): string {
  const hash = createHash('sha256').update(url).digest('hex').slice(0, 24);
  return `content_${hash}`;
}

type CheerioAPI = Awaited<ReturnType<typeof import('cheerio')['load']>>;
type CheerioElement = ReturnType<CheerioAPI>;

/** Detect if URL is an ArXiv abstract page */
function isArxivAbsPage(url: string): boolean {
  return /arxiv\.org\/(abs|pdf)\//.test(url);
}

/** Extract ArXiv abs page: title + authors + abstract + subjects */
function extractArxiv($: CheerioAPI): string[] {
  const paragraphs: string[] = [];

  // Title — h1.title or .title.mathjax
  const title = $('.title').first().text().replace(/^Title:?\s*/i, '').replace(/\s+/g, ' ').trim();
  if (title && title.length > 5) paragraphs.push(`## ${title}`);

  // Authors
  const authors = $('.authors').first().text().replace(/^Authors?:?\s*/i, '').replace(/\s+/g, ' ').trim();
  if (authors) paragraphs.push(`**作者：** ${authors}`);

  // Submission date
  const submitted = $('.submission-history').first().text().trim().split('\n')[0]?.trim();
  if (submitted) paragraphs.push(`**提交时间：** ${submitted}`);

  // Abstract
  const abstract = $('blockquote.abstract').first().text()
    .replace(/^Abstract:?\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (abstract && abstract.length > 20) {
    paragraphs.push('### 摘要');
    // Split into sentences for better translation chunking
    const sentences = abstract.match(/[^.!?]+[.!?]+/g) ?? [abstract];
    let chunk = '';
    for (const s of sentences) {
      if (chunk.length + s.length > MAX_PARA_CHARS) {
        if (chunk) paragraphs.push(chunk.trim());
        chunk = s;
      } else {
        chunk += s;
      }
    }
    if (chunk.trim()) paragraphs.push(chunk.trim());
  }

  // Subjects / MSC codes
  const subjects = $('.subjects').first().text().replace(/^Subjects?:?\s*/i, '').replace(/\s+/g, ' ').trim();
  if (subjects) paragraphs.push(`**研究领域：** ${subjects}`);

  // Comments (page count, conference, etc.)
  const comments = $('.metatable td.comments').first().text().replace(/\s+/g, ' ').trim();
  if (comments) paragraphs.push(`**备注：** ${comments}`);

  return paragraphs.filter((p) => p.length > 3);
}

/** Extract generic paragraphs preserving heading structure as Markdown */
function extractParagraphs($: CheerioAPI, el: CheerioElement): string[] {
  const paragraphs: string[] = [];

  el.find('h1,h2,h3,h4,h5,h6,p,li').each((_, node) => {
    const tag = (node as { tagName?: string }).tagName?.toLowerCase() ?? 'p';
    const text = $(node).text().replace(/\s+/g, ' ').trim();
    if (text.length < 15) return;

    if (tag.match(/^h[1-6]$/)) {
      const level = parseInt(tag[1]);
      paragraphs.push(`${'#'.repeat(level)} ${text}`);
    } else {
      paragraphs.push(text);
    }
  });

  return paragraphs;
}

async function translateParagraphs(paragraphs: string[]): Promise<string[]> {
  const result: string[] = [];
  for (const para of paragraphs) {
    // Preserve markdown heading prefix, translate text only
    const headingMatch = para.match(/^(#{1,6} )(.*)/);
    if (headingMatch) {
      const translated = await translateToZh(headingMatch[2].slice(0, MAX_PARA_CHARS));
      result.push(`${headingMatch[1]}${translated}`);
    } else if (para.startsWith('**') && para.includes('：')) {
      // Bold label lines (作者、研究领域 etc.) — already have Chinese label, translate value
      const colonIdx = para.indexOf('：');
      const label = para.slice(0, colonIdx + 1);
      const value = para.slice(colonIdx + 1).trim();
      const translated = await translateToZh(value.slice(0, MAX_PARA_CHARS));
      result.push(`${label} ${translated}`);
    } else {
      const translated = await translateToZh(para.slice(0, MAX_PARA_CHARS));
      result.push(translated);
    }
  }
  return result;
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get('url');

  if (!url) {
    return NextResponse.json({ error: 'url param required' }, { status: 400 });
  }

  try {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('bad protocol');
  } catch {
    return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
  }

  const key = cacheKey(url);
  const cached = await fileCacheGet<{ content: string; translatedContent: string }>(key);
  if (cached) {
    return NextResponse.json({ ...cached, fromCache: true });
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    let html: string;
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        },
        signal: controller.signal,
      });

      if (!res.ok) {
        return NextResponse.json(
          { error: `Source returned ${res.status}` },
          { status: 422 }
        );
      }
      html = await res.text();
    } finally {
      clearTimeout(timeoutId);
    }

    const { load } = await import('cheerio');
    const $ = load(html);

    let paragraphs: string[] = [];

    // --- ArXiv specialised extractor ---
    if (isArxivAbsPage(url)) {
      paragraphs = extractArxiv($);
    }

    // --- Generic extractor (fallback for ArXiv too if extraction fails) ---
    if (paragraphs.length < 2) {
      $(STRIP_SELECTORS.join(',')).remove();

      let contentEl: ReturnType<typeof $> | null = null;
      for (const sel of CONTENT_SELECTORS) {
        const el = $(sel).first();
        if (el.length && el.text().trim().length > 200) {
          contentEl = el;
          break;
        }
      }
      if (!contentEl) contentEl = $('body');

      paragraphs = extractParagraphs($, contentEl as CheerioElement);

      if (paragraphs.length < 3) {
        const raw = (contentEl as CheerioElement).text().replace(/[ \t]+/g, ' ').trim();
        paragraphs = raw
          .split(/\n{2,}|\n/)
          .map((p) => p.trim())
          .filter((p) => p.length > 20);
      }
    }

    if (paragraphs.length === 0) {
      return NextResponse.json({ error: 'Could not extract article content' }, { status: 422 });
    }

    // Truncate to MAX_CHARS total
    let totalChars = 0;
    const truncated: string[] = [];
    for (const p of paragraphs) {
      if (totalChars + p.length > MAX_CHARS) break;
      truncated.push(p);
      totalChars += p.length;
    }

    const content = truncated.join('\n\n');
    const translatedParagraphs = await translateParagraphs(truncated);
    const translatedContent = translatedParagraphs.join('\n\n');

    const payload = { content, translatedContent };
    await fileCacheSet(key, payload, CONTENT_TTL);

    return NextResponse.json({ ...payload, fromCache: false });
  } catch (err) {
    const msg = (err as Error).message ?? '';
    if (msg.includes('aborted') || msg.includes('timeout')) {
      return NextResponse.json({ error: 'Request timed out' }, { status: 504 });
    }
    console.error('[ArticleContent] Error:', msg.slice(0, 120));
    return NextResponse.json({ error: 'Failed to fetch article' }, { status: 500 });
  }
}
