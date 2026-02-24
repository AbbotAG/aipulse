import { promises as fs } from 'fs';
import path from 'path';

const CACHE_DIR = path.join(process.cwd(), 'cache');

function sanitizeKey(key: string): string {
  return key.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100);
}

export async function fileCacheGet<T>(key: string): Promise<T | null> {
  if (process.env.VERCEL) return null;
  try {
    const filePath = path.join(CACHE_DIR, `${sanitizeKey(key)}.json`);
    const raw = await fs.readFile(filePath, 'utf-8');
    const { data, expiresAt } = JSON.parse(raw);
    if (Date.now() > expiresAt) {
      await fs.unlink(filePath).catch(() => null);
      return null;
    }
    return data as T;
  } catch {
    return null;
  }
}

export async function fileCacheSet<T>(
  key: string,
  data: T,
  ttlSeconds: number
): Promise<void> {
  if (process.env.VERCEL) return;
  try {
    await fs.mkdir(CACHE_DIR, { recursive: true });
    const filePath = path.join(CACHE_DIR, `${sanitizeKey(key)}.json`);
    await fs.writeFile(
      filePath,
      JSON.stringify({ data, expiresAt: Date.now() + ttlSeconds * 1000 }),
      'utf-8'
    );
  } catch (err) {
    console.warn('[FileCache] Write failed:', err);
  }
}
