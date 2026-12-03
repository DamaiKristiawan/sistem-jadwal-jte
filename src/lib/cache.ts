import { revalidateTag, unstable_cache } from "next/cache";

export const CACHE_TAG_JADWAL = "jadwal";
export const CACHE_TAG_MASTER = "master-data";
export const CACHE_REVALIDATE_SECONDS = 60;

/**
 * Wraps an async query with Next.js Data Cache (`unstable_cache`).
 * Falls back to direct execution only if invoked outside a Next.js runtime (e.g. CLI scripts).
 */
export function cachedQuery<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => Promise<TResult>,
  keyParts: string[],
  tags: string[],
  revalidate: number = CACHE_REVALIDATE_SECONDS
): (...args: TArgs) => Promise<TResult> {
  const cachedFn = unstable_cache(fn, keyParts, { tags, revalidate });

  return async (...args: TArgs): Promise<TResult> => {
    try {
      return await cachedFn(...args);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg.includes("incrementalCache missing")) {
        return fn(...args);
      }
      throw err;
    }
  };
}

/**
 * Invalidates cached schedule queries immediately on mutation.
 */
export function invalidateJadwalCache(): void {
  revalidateTag(CACHE_TAG_JADWAL, { expire: 0 });
}

/**
 * Invalidates both master-data and schedule caches immediately on mutation.
 */
export function invalidateMasterAndJadwalCache(): void {
  revalidateTag(CACHE_TAG_MASTER, { expire: 0 });
  revalidateTag(CACHE_TAG_JADWAL, { expire: 0 });
}
