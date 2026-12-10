/**
 * Wraps a loader so each key is loaded once and every caller gets the same promise, which React's `use` needs to wait
 * for data without loading it again on each render. A failed load is forgotten, so the next call tries again.
 */
export function cachedByKey<T>(load: (key: string) => Promise<T>): (key: string) => Promise<T> {
  const loaded = new Map<string, Promise<T>>();
  return key => {
    const known = loaded.get(key);
    if (known) return known;
    const loading = load(key);
    loaded.set(key, loading);
    loading.catch(() => { if (loaded.get(key) === loading) loaded.delete(key); });
    return loading;
  };
}
