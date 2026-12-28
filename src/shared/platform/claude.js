export const capCache = new Map();

export function useCapability(e, t = 1e4) {
  if (capCache.has(e)) return capCache.get(e);
  const n = new Promise((r) => {
    const s = window.claude;
    if (!s || typeof s.use != "function") return r(null);
    const l = setTimeout(() => r(null), t);
    s.use(e)
      .then((a) => {
        clearTimeout(l);
        r(a ?? null);
      })
      .catch(() => {
        clearTimeout(l);
        r(null);
      });
  });
  capCache.set(e, n);
  return n;
}
