// The shop's stock on this device: edits to the demo frames in localStorage,
// frames the shop adds (with their pictures) in IndexedDB.
import { STOCK } from './catalog.js';

const KEY = 'wasla-mirror';
const EMPTY = { shop: '', edits: {}, removed: [] };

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

export const shopName = () => settings().shop || 'اسم محلك هون';
export const setShopName = (shop) => write({ ...settings(), shop: shop.trim().slice(0, 40) });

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
    s.src = 'frames/frames.js';
    s.onload = () => ok(window.DEMO_FRAMES);
    s.onerror = () => no(new Error('frames/frames.js'));
    document.head.append(s);
  });
  pack.catch(() => { pack = undefined; });
  return pack;
}
const urls = new Map();
function url(id, part, blob) {
  const k = `${id}:${part}`;
  if (!urls.has(k)) urls.set(k, URL.createObjectURL(blob));
  return urls.get(k);
}

/** Every frame the shop has, demo ones first, newest additions on top. */
export async function allFrames() {
  const m = await demoPack();
  const s = settings();
  const demo = STOCK.filter((f) => !s.removed.includes(f.id)).map((f) => ({
    stock: true, ...f, ...s.edits[f.id],
    ...m[f.id],
  }));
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
      front: url(f.id, 'f', f.frontBlob), mask: url(f.id, 'm', f.maskBlob), thumb: url(f.id, 't', f.thumbBlob),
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
}

export async function addFrame(record) {
  const id = `own-${Date.now().toString(36)}`;
  await tx('readwrite', (o) => o.put({ id, added: Date.now(), stock: true, ...record }));
  return id;
}

export async function removeFrame(frame) {
  if (frame.own) {
    await tx('readwrite', (o) => o.delete(frame.id));
  } else {
    const s = settings();
    write({ ...s, removed: [...new Set([...s.removed, frame.id])] });
  }
}

/** Puts the demo frames back as they came; frames the shop added stay. */
export function restoreDemo() {
  write({ ...settings(), edits: {}, removed: [] });
}
