import { createHash } from 'crypto';

export function generateArticleId(url: string, publishedAt: string): string {
  const input = `${url}::${publishedAt.slice(0, 10)}`;
  return createHash('sha256').update(input).digest('hex').slice(0, 16);
}
