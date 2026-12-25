// Keeps the site and the face reader on this device, so the mirror also works
// when the shop's internet is down. The work itself is in tools/sw.js.
const FAR = /^https:\/\/(cdn\.jsdelivr\.net|storage\.googleapis\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

export function register() {
  if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return;
  navigator.serviceWorker.register('sw.js').catch((e) => console.warn('offline copy unavailable', e));
}

/** Hands over what this page has loaded from other hosts, for the next visit without internet. */
export async function keepLoaded() {
  if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return;
  const { active } = await navigator.serviceWorker.ready;
  const urls = performance.getEntriesByType('resource').map((r) => r.name).filter((u) => FAR.test(u));
  active?.postMessage({ keep: [...new Set(urls)] });
}
