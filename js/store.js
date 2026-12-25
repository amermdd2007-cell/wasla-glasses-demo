// The shop's stock on this device: edits to the demo frames in localStorage,
// frames the shop adds (with their pictures) in IndexedDB.
import { STOCK } from './catalog.js';

const KEY = 'wasla-mirror';
const EMPTY = { shop: '', edits: {}, removed: [], backup: 0, changed: 0 };

export function settings() {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return { ...EMPTY };
  }
}

function write(next) {
  localStorage.setItem(KEY, JSON.stringify(next));
}
/** Remembers that there is something the last backup does not have. */
const touch = () => write({ ...settings(), changed: Date.now() });

export const shopName = () => settings().shop || 'مراية النظارات';
export const setShopName = (shop) => write({ ...settings(), shop: shop.trim().slice(0, 40), changed: Date.now() });

// ---- IndexedDB, one store ----
let dbp;
function db() {
  dbp ??= new Promise((ok, no) => {
    const r = indexedDB.open(KEY, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('frames', { keyPath: 'id' });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
  return dbp;
}
async function tx(mode, run) {
  const d = await db();
  return new Promise((ok, no) => {
    const t = d.transaction('frames', mode);
    const q = run(t.objectStore('frames'));
    t.oncomplete = () => ok(q?.result);
    t.onerror = () => no(t.error);
    t.onabort = () => no(t.error);
  });
}

// The demo frames come as one script, pictures included, so the page also works
// when it is opened straight from a folder, where browsers block everything else.
let pack;
function demoPack() {
  pack ??= new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = `frames/pack.js${window.BUILD ? `?v=${window.BUILD}` : ''}`;
    s.onload = () => ok(window.DEMO_FRAMES);
    s.onerror = () => no(new Error('frames/pack.js'));
    document.head.append(s);
  });
  pack.catch(() => { pack = undefined; });
  return pack;
}
const urls = new Map();
function url(f, part, blob) {
  const k = `${f.id}:${f.rev ?? 0}:${part}`;   // a new picture gets a new rev
  if (!urls.has(k)) urls.set(k, URL.createObjectURL(blob));
  return urls.get(k);
}

/** The same measurements for another real width, or moved up or down the face. */
export function sized(meta, width = meta.w, lift = meta.lift ?? 0) {
  const k = width / meta.w;
  const m = { ...meta, lift };
  for (const p of ['w', 'imgW', 'imgH', 'pivotY', 'hingeY', 'lensH']) m[p] = meta[p] * k;
  return m;
}

/** Every frame the shop has, demo ones first, newest additions on top. */
export async function allFrames() {
  const m = await demoPack();
  const s = settings();
  const demo = STOCK.filter((f) => !s.removed.includes(f.id)).map((f) => ({
    stock: true, ...f, ...s.edits[f.id],
    ...m[f.id],
  })).map((f) => ({ ...f, meta: sized(f.meta, f.width, f.lift) }));
  let own = [];
  try {
    own = (await tx('readonly', (o) => o.getAll())) ?? [];
  } catch (e) {
    console.warn('own frames unavailable', e);
  }
  own.sort((a, b) => b.added - a.added);
  return [
    ...own.map((f) => ({
      ...f, own: true,
      front: url(f, 'f', f.frontBlob), mask: url(f, 'm', f.maskBlob), thumb: url(f, 't', f.thumbBlob),
    })),
    ...demo,
  ];
}

export async function editFrame(frame, change) {
  if (frame.own) {
    const cur = await tx('readonly', (o) => o.get(frame.id));
    await tx('readwrite', (o) => o.put({ ...cur, ...change }));
  } else {
    const s = settings();
    s.edits[frame.id] = { ...s.edits[frame.id], ...change };
    write(s);
  }
  touch();
}

export async function addFrame(record) {
  const id = `own-${Date.now().toString(36)}`;
  await tx('readwrite', (o) => o.put({ id, added: Date.now(), stock: true, ...record }));
  navigator.storage?.persist?.().catch(() => {});   // ask the browser not to clear the shop's frames
  touch();
  return id;
}

export async function removeFrame(frame) {
  if (frame.own) {
    await tx('readwrite', (o) => o.delete(frame.id));
  } else {
    const s = settings();
    write({ ...s, removed: [...new Set([...s.removed, frame.id])] });
  }
  touch();
}

/** Puts the demo frames back as they came; frames the shop added stay. */
export function restoreDemo() {
  write({ ...settings(), edits: {}, removed: [], changed: Date.now() });
}

// ---- backup file ----
const BLOBS = ['frontBlob', 'maskBlob', 'thumbBlob'];
const toText = (blob) => new Promise((ok, no) => {
  const r = new FileReader();
  r.onload = () => ok(r.result);
  r.onerror = () => no(r.error);
  r.readAsDataURL(blob);
});
function toBlob(text) {
  const m = /^data:(image\/(?:webp|png|jpeg));base64,([A-Za-z0-9+/=]+)$/.exec(text);
  if (!m) throw new Error('backup');
  const raw = atob(m[2]);
  const b = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) b[i] = raw.charCodeAt(i);
  return new Blob([b], { type: m[1] });
}

/** Everything the shop entered, pictures included, as one file. The staff code stays out. */
export async function makeBackup() {
  const { shop, edits, removed } = settings();
  const own = (await tx('readonly', (o) => o.getAll())) ?? [];
  const frames = await Promise.all(own.map(async (f) => {
    const out = { ...f };
    for (const b of BLOBS) out[b] = await toText(f[b]);
    return out;
  }));
  return new Blob([JSON.stringify({ kind: KEY, version: 1, at: Date.now(), shop, edits, removed, frames })], { type: 'application/json' });
}
export const backupDone = () => write({ ...settings(), backup: Date.now() });

/** Reads and checks a backup file without changing anything. */
export async function readBackup(file) {
  const d = JSON.parse(await file.text());
  const plain = (o) => o && typeof o === 'object' && !Array.isArray(o);
  if (d?.kind !== KEY || d.version !== 1 || !Array.isArray(d.frames) || !plain(d.edits) || !Array.isArray(d.removed)) throw new Error('backup');
  const frames = d.frames.map((f) => {
    if (typeof f.id !== 'string' || typeof f.name !== 'string' || !Number.isFinite(f.price) || !Number.isFinite(f.meta?.w)) throw new Error('backup');
    const out = { ...f };
    for (const b of BLOBS) out[b] = toBlob(f[b]);
    return out;
  });
  return { shop: String(d.shop ?? '').slice(0, 40), edits: d.edits, removed: d.removed.map(String), frames, at: d.at };
}

/** Puts a backup in: its frames replace the ones with the same id, others stay. */
export async function useBackup(b) {
  await tx('readwrite', (o) => {
    for (const f of b.frames) o.put({ ...f, rev: Date.now() });
  });
  write({ ...settings(), shop: b.shop, edits: b.edits, removed: b.removed, changed: Date.now() });
}
