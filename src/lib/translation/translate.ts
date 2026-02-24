import { createHash } from 'crypto';
import { fileCacheGet, fileCacheSet } from '@/lib/cache/fileCache';

const TRANSLATION_TTL = 30 * 24 * 60 * 60; // 30 days
const DELAY_MS = 200; // Between calls to avoid rate limiting

function cacheKey(text: string): string {
  const hash = createHash('sha256').update(text).digest('hex').slice(0, 24);
  return `translate:${hash}`;
}

function isAlreadyChinese(text: string): boolean {
  const cjkCount = (text.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) ?? []).length;
  return cjkCount / text.length > 0.2;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Translate text to Chinese.
 * - Returns cached translation instantly (no delay).
 * - If not cached: calls Google Translate, caches result.
 * - Graceful degradation: returns original text on any error.
 */
export async function translateToZh(text: string): Promise<string> {
  if (!text || text.trim().length < 3) return text;
  if (isAlreadyChinese(text)) return text;
  if (process.env.SKIP_TRANSLATION === 'true') return text;

  const key = cacheKey(text);

  // Fast path: serve from cache with no delay
  const cached = await fileCacheGet<string>(key);
  if (cached) return cached;

  // Slow path: call API with rate-limit delay
  await sleep(DELAY_MS);

  try {
    const { translate } = await import('@vitalets/google-translate-api');
    const result = await translate(text, { to: 'zh-CN' });
    const translated = result.text;

    if (translated && translated.length > 0) {
      await fileCacheSet(key, translated, TRANSLATION_TTL);
      return translated;
    }
    return text;
  } catch (err) {
    const msg = (err as Error).message ?? '';
    if (!msg.includes('TooManyRequests') && !msg.includes('429')) {
      console.warn('[Translate] Error (returning original):', msg.slice(0, 80));
    }
    return text; // Graceful degradation
  }
}

/**
 * Non-blocking translation: fires translation in background to warm the cache.
 * Returns immediately. Use when you don't need the result synchronously.
 */
export function translateToZhBackground(text: string): void {
  if (!text || text.trim().length < 3) return;
  if (isAlreadyChinese(text)) return;
  if (process.env.SKIP_TRANSLATION === 'true') return;
  // Fire and forget — do not await
  translateToZh(text).catch(() => {/* silent */});
}
