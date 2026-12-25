import { SHAPES, choose, reason, sizeFit } from './catalog.js';
import { allFrames, shopName } from './store.js';
import { loadEngine, lookNow, framing, Measure, Tracker } from './face.js';
import { Fitter } from './fitter.js';
import { STYLES, drawAvatar, headOf, headPath, mixHead } from './avatar.js';
import { plate } from './plate.js';

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const MAX_SHOTS = 4;

const mirror = $('mirror');
const stage = $('stage');
const view = $('view');
const ctx = view.getContext('2d');
const video = $('video');
const hint = $('hint');

const S = {
  mode: null,        // camera | photo | drawn
  phase: null,       // wait | measure | try | trouble
  shape: 'oval',
  second: null,
  faceMm: null,
  style: 'short',
  type: 'optical',
  frames: [],
  pick: null,        // what the mirror chose
  order: [],         // what the arrows walk through
  all: false,        // the rest of the shop's frames are open
  frame: null,
  shots: [],
};

let fitter;
let engine = null;
let stream = null;
let raf = 0;
let run = 0;             // goes up on every new session, so late work can tell it is stale
let measure = null;
let tracker = new Tracker();
let pose = null;
let still = null;        // photo mode: { canvas, pose }
let head = null;         // drawn mode: the head on screen
let morph = null;
let dirty = true;
let lastFrame = -1;
let lastFace = 0;
let ticks = 0;
let painted = false;     // the canvas holds a finished picture

// ---------- start screen ----------
const dots = plate($('plate'));
dots.start();
const paintShop = () => document.querySelectorAll('[data-shop]').forEach((n) => { n.textContent = shopName(); });
paintShop();
if (document.fullscreenEnabled) {
  $('full').hidden = false;
  $('full').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
}
// The frames are needed the moment the measuring ends, so they load right away.
allFrames().catch((e) => console.warn('frames not ready yet', e));
// The face reader is the heavy part; fetch it while the customer reads.
// One look at a drawn face warms it up, so the first real one is quick.
const warm = setTimeout(async () => {
  try {
    const e = await loadEngine();
    const c = document.createElement('canvas');
    c.width = 960;
    c.height = 720;
    drawAvatar(c.getContext('2d'), 960, 720, headOf('oval'));
    if (mirror.hidden) lookNow(e, c);
    engine = e;
  } catch (e) {
    console.warn('face reader not ready yet', e);
  }
}, 700);
addEventListener('pagehide', () => clearTimeout(warm));

$('goCamera').onclick = () => openCamera();
$('goDrawn').onclick = () => openDrawn();
$('byHand').onclick = () => openDrawn();
$('troubleDrawn').onclick = () => openDrawn();
$('retry').onclick = () => openCamera();
$('photo').onchange = (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (f) openPhoto(f);
};

function setPhase(p) {
  S.phase = p;
  mirror.dataset.phase = p;
}

const say = (t) => { if (hint.textContent !== t) hint.textContent = t; };

function enter() {
  run++;
  stopCamera();
  $('trouble').hidden = true;
  $('dial').classList.remove('done');
  measure = null;
  pose = null;
  still = null;
  tracker = new Tracker();
  S.second = null;
  S.faceMm = null;
  lastFrame = -1;
  dirty = true;
  if (mirror.hidden) {
    mirror.hidden = false;
    dots.stop();
    const r = $('plate').getBoundingClientRect();
    const at = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
    if (!calm.matches) {
      mirror.animate(
        [{ clipPath: `circle(${r.width / 2}px at ${at})` }, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${at})` }],
        { duration: 620, easing: 'cubic-bezier(.77,0,.175,1)' },
      );
    }
    $('start').inert = true;
  }
  if (!fitter) {
    try {
      fitter = new Fitter();
    } catch {
      trouble('هالجهاز ما بيقدر يعرض المراية', 'المتصفح ما بيدعم الرسم المطلوب. جرّب متصفح Chrome محدّث أو جهاز ثاني.');
      return false;
    }
  }
  fitter.take();
  size();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(loop);
  return true;
}

function trouble(title, text) {
  stopCamera();
  say('');
  setPhase('trouble');
  $('troubleTitle').textContent = title;
  $('troubleText').textContent = text;
  $('trouble').hidden = false;
}

function size() {
  const r = stage.getBoundingClientRect();
  const d = Math.min(devicePixelRatio || 1, 2);
  const k = Math.min(1, 1440 / (Math.max(r.width, r.height) * d));
  const w = Math.max(2, Math.round(r.width * d * k));
  const h = Math.max(2, Math.round(r.height * d * k));
  if (view.width !== w || view.height !== h) {
    view.width = w;
    view.height = h;
    painted = false;
    tracker.reset();
    dirty = true;
    if (still) framePhoto();
  }
}
new ResizeObserver(() => mirror.hidden || size()).observe(stage);

// ---------- camera ----------
async function openCamera() {
  if (!enter()) return;
  const me = run;
  S.mode = 'camera';
  setPhase('wait');
  setChecks(null);
  if (!navigator.mediaDevices?.getUserMedia) {
    trouble('المتصفح ما بيقدر يفتح الكاميرا', 'افتح الموقع من رابط آمن بيبدأ بـ https، أو ارفع صورة من الجهاز.');
    return;
  }
  say('اسمح للكاميرا من الرسالة اللي طلعت فوق');
  try {
    const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } });
    if (me !== run) {
      s.getTracks().forEach((t) => t.stop());
      return;
    }
    stream = s;
    video.srcObject = s;
    await video.play();
  } catch (e) {
    if (me !== run) return;
    if (e.name === 'NotAllowedError' || e.name === 'SecurityError') trouble('الكاميرا مش مسموحة', 'اسمح للموقع يستخدم الكاميرا من الإشارة اللي جنب عنوان الصفحة، وبعدها جرّب كمان مرة.');
    else if (e.name === 'NotFoundError' || e.name === 'OverconstrainedError') trouble('ما لقينا كاميرا على هالجهاز', 'وصّل كاميرا وجرّب كمان مرة، أو ارفع صورة.');
    else trouble('الكاميرا ما فتحت', 'يمكن في برنامج ثاني بيستخدمها. سكّره وجرّب كمان مرة.');
    return;
  }
  if (!await ready(me)) return;
  measure = new Measure(24);
  setPhase('measure');
}

/** Waits for the face reader; explains itself when that takes long or fails. */
async function ready(me) {
  if (engine) return true;
  say('بنجهّز المراية، أول مرة بتاخد شوي');
  try {
    engine = await loadEngine();
  } catch (e) {
    console.error(e);
    if (me === run) trouble('المراية ما تجهّزت', 'قارئ الوجه بيتحمّل من الإنترنت أول مرة. تأكد من الاتصال وجرّب كمان مرة.');
    return false;
  }
  if (me !== run) return false;
  say('');
  return true;
}

function stopCamera() {
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  video.srcObject = null;
}

function setChecks(f) {
  $('cFace').classList.toggle('ok', !!f?.face);
  $('cNear').classList.toggle('ok', !!f?.near);
  $('cStraight').classList.toggle('ok', !!f?.straight);
}

const TICKS = 72;
for (let i = 0; i < TICKS; i++) {
  const a = (i / TICKS) * Math.PI * 2 - Math.PI / 2;
  const n = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  const long = i % 6 === 0;
  for (const [k, r] of [['1', long ? 176 : 181], ['2', 194]]) {
    n.setAttribute(`x${k}`, 200 + Math.cos(a) * r);
    n.setAttribute(`y${k}`, 200 + Math.sin(a) * r);
  }
  $('ticks').append(n);
}
function setDial(p) {
  [...$('ticks').children].forEach((n, i) => n.classList.toggle('on', i < p * TICKS));
}

function drawCamera(now) {
  const W = view.width;
  const H = view.height;
  const k = Math.max(W / video.videoWidth, H / video.videoHeight);
  const w = video.videoWidth * k;
  const h = video.videoHeight * k;
  ctx.setTransform(-1, 0, 0, 1, W, 0);
  ctx.drawImage(video, (W - w) / 2, (H - h) / 2, w, h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (!engine || S.phase === 'wait') return;
  const raw = lookNow(engine, view);
  if (raw) lastFace = now;
  if (S.phase === 'measure') {
    const f = framing(raw);
    setChecks(f);
    if (f.near && f.straight) {
      setDial(measure.add(raw));
      say('ضل ثابت');
      if (measure.progress >= 1) finish(measure.result());
    } else {
      say(f.hint);
    }
    return;
  }
  if (raw) pose = tracker.update(raw, now);
  else if (now - lastFace > 350) pose = null;
  if (now - lastFace > 1500) say('وقّف قدام الكاميرا');
  else say('');
  if (!pose) return;
  if (ticks++ % 12 === 0) feelLight();
  ctx.drawImage(fitter.render(W, H, pose, now), 0, 0);
  painted = true;
}

// Glasses in a dim shop should look dim too.
const lamp = document.createElement('canvas');
lamp.width = lamp.height = 8;
const lampCtx = lamp.getContext('2d', { willReadFrequently: true });
function feelLight(snap) {
  const { cx, cy, w } = pose.box;
  lampCtx.drawImage(view, cx - w * .35, cy - w * .3, w * .7, w * .7, 0, 0, 8, 8);
  const d = lampCtx.getImageData(0, 0, 8, 8).data;
  let s = 0;
  for (let i = 0; i < d.length; i += 4) s += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11;
  const goal = Math.min(1.08, Math.max(.6, .62 + (s / 64 / 255) * .78));
  fitter.light = snap ? goal : fitter.light + (goal - fitter.light) * .35;
}

// ---------- photo ----------
async function openPhoto(file) {
  if (!enter()) return;
  const me = run;
  S.mode = 'photo';
  setPhase('wait');
  setChecks(null);
  ctx.clearRect(0, 0, view.width, view.height);
  let img;
  try {
    img = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    if (me === run) trouble('الصورة ما فتحت', 'جرّب صورة ثانية بصيغة JPG أو PNG.');
    return;
  }
  if (me !== run || !await ready(me)) return;
  const k = Math.min(1, 1800 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * k);
  c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  let raw = null;
  for (let i = 0; i < 4; i++) raw = lookNow(engine, c);
  if (!raw) {
    trouble('ما لقينا وجه واضح بالصورة', 'جرّب صورة من قدّام، الوجه فيها كبير والإضاءة منيحة.');
    return;
  }
  const m = new Measure(3);
  for (let i = 0; i < 3; i++) {
    raw = lookNow(engine, c) ?? raw;
    m.add(raw);
  }
  const t = new Tracker();
  still = { canvas: c, box: t.update(raw, performance.now()).box, straight: framing(raw).straight };
  finish(m.result());
}

/** Crops the photo round the face to fill the stage, then reads it again there. */
function framePhoto() {
  const { canvas: c, box } = still;
  const W = view.width;
  const H = view.height;
  let w = Math.max(box.w * 2.5, (box.w * 2.3 * W) / H);
  const most = Math.min(c.width, (c.height * W) / H);
  w = Math.min(w, most);
  const h = (w * H) / W;
  const x = Math.min(c.width - w, Math.max(0, box.cx - w / 2));
  const y = Math.min(c.height - h, Math.max(0, box.cy - h * .47));
  const base = document.createElement('canvas');
  base.width = W;
  base.height = H;
  base.getContext('2d').drawImage(c, x, y, w, h, 0, 0, W, H);
  const t = new Tracker();
  t.eyesMm = tracker.eyesMm;
  let p = null;
  for (let i = 0; i < 5; i++) {
    const raw = lookNow(engine, base);
    if (raw) {
      t.reset();
      p = t.update(raw, performance.now());
    }
  }
  still.base = base;
  still.pose = p;
  dirty = true;
}

// ---------- drawn face ----------
function openDrawn() {
  if (!enter()) return;
  S.mode = 'drawn';
  head = headOf(S.shape);
  fitter.light = 1;
  beginTry();
  openShapes(true);
}

function drawStill(now) {
  const W = view.width;
  const H = view.height;
  if (S.mode === 'photo') {
    if (!still?.base) return;
    ctx.drawImage(still.base, 0, 0);
    pose = still.pose;
    if (pose) feelLight(true);
  } else {
    if (morph) {
      const t = Math.min(1, (now - morph.t0) / 380);
      head = mixHead(morph.from, morph.to, 1 - (1 - t) ** 3);
      if (t >= 1) morph = null;
    }
    pose = drawAvatar(ctx, W, H, head, S.style);
  }
  if (pose) ctx.drawImage(fitter.render(W, H, pose, now), 0, 0);
  painted = !!pose;
}

// ---------- the loop ----------
function loop(now) {
  raf = requestAnimationFrame(loop);
  if ($('compare').open) return;
  try {
    if (S.mode === 'camera') {
      if (!stream || video.readyState < 2 || !video.videoWidth || video.currentTime === lastFrame) return;
      lastFrame = video.currentTime;
      drawCamera(now);
    } else if (S.phase === 'try') {
      if (!dirty && !morph && now - fitter.since > 400) return;
      dirty = false;
      drawStill(now);
    }
  } catch (e) {
    cancelAnimationFrame(raf);
    console.error(e);
    trouble('المراية وقفت', 'صار خطأ وإحنا بنرسم النظارة. جرّب كمان مرة.');
  }
}

// ---------- results ----------
function finish(r) {
  S.shape = r.shape;
  S.second = r.second;
  S.faceMm = r.fitMm;
  tracker.eyesMm = r.eyesMm;
  tracker.reset();
  setDial(1);
  const dial = $('dial');
  if (S.mode === 'camera') {
    dial.classList.add('done');
    dial.addEventListener('animationend', () => {
      dial.classList.remove('done');
      setDial(0);
    }, { once: true });
  } else {
    setDial(0);
  }
  beginTry();
}

async function beginTry() {
  setPhase('try');
  say('');
  size();
  if (S.mode === 'photo') framePhoto();
  $('shootText').textContent = S.mode === 'camera' ? 'صوّرني' : 'احفظها للمقارنة';
  $('styles').hidden = S.mode !== 'drawn';
  openShapes(false);
  paintFace();
  const me = run;
  S.frames = await allFrames();
  if (me !== run) return;
  S.frame = null;
  S.all = false;
  decide();
}

/** The mirror chooses for this face and puts its choice on. */
function decide() {
  paintRack();
  $('rack').scrollTo({ top: 0, left: 0 });
  if (S.pick) wear(S.pick);
}

function paintFace() {
  const s = SHAPES[S.shape];
  $('faceName').textContent = `وجهك ${s.name}`;
  let note = s.advice;
  if (S.second && S.mode !== 'drawn') note += ` وقريب كمان من ${SHAPES[S.second].name}.`;
  if (still && !still.straight) note = `الصورة مش من قدّام تماماً، فالنتيجة تقريبية. ${note}`;
  $('faceNote').textContent = note;
  $('faceIcon').setAttribute('d', headPath(S.shape, 56));
  for (const b of $('shapes').children) b.setAttribute('aria-pressed', b.dataset.s === S.shape);
  for (const b of $('styles').children) b.setAttribute('aria-pressed', b.dataset.s === S.style);
}

function openShapes(on) {
  $('shapes').hidden = !on;
  $('change').setAttribute('aria-expanded', on);
}
$('change').onclick = () => openShapes($('shapes').hidden);

for (const [id, s] of Object.entries(SHAPES)) {
  const b = el('button', { type: 'button', innerHTML: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${headPath(id, 48)}"/></svg>${s.name}` });
  b.dataset.s = id;
  b.onclick = () => {
    if (S.shape === id) return;
    S.shape = id;
    S.second = null;
    if (S.mode === 'drawn') morph = { from: { ...head }, to: headOf(id), t0: performance.now() };
    paintFace();
    decide();
  };
  $('shapes').append(b);
}
for (const s of STYLES) {
  const b = el('button', { type: 'button', textContent: s.name });
  b.dataset.s = s.id;
  b.onclick = () => {
    S.style = s.id;
    dirty = true;
    paintFace();
  };
  $('styles').append(b);
}

$('filter').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || b.dataset.f === S.type) return;
  S.type = b.dataset.f;
  paintType();
  decide();
};
function paintType() {
  for (const x of $('filter').children) x.setAttribute('aria-pressed', x.dataset.f === S.type);
}

const money = (n) => `${n} دينار`;

function card(frame, big) {
  const b = el('button', { type: 'button', className: big ? 'item pick' : 'item' },
    el('img', { src: frame.thumb, alt: '', decoding: 'async' }),
    el('b', { textContent: frame.name }),
    el('span', { textContent: money(frame.price) }));
  b.dataset.id = frame.id;
  b.setAttribute('aria-pressed', frame.id === S.frame?.id);
  b.onclick = () => wear(frame);
  return b;
}
const block = (title, ...kids) => el('section', {}, el('h3', { textContent: title }), ...kids);
const cards = (list) => el('ul', {}, ...list.map((f) => el('li', {}, card(f))));

function paintRack() {
  const { pick, others, rest } = choose(S.frames.filter((f) => f.stock && f.type === S.type), S.shape, S.faceMm);
  S.pick = pick;
  S.order = [pick, ...others, ...(S.all ? rest : [])].filter(Boolean);
  const rack = $('rack');
  if (!pick) {
    rack.replaceChildren(el('p', { className: 'none', textContent: 'ما في نظارات متوفرة من هالنوع. ضيفها من صفحة المحل.' }));
    return;
  }
  const parts = [block('اختيار المراية إلك', card(pick, true))];
  if (others.length) parts.push(block('إذا بدك غيرها', cards(others)));
  if (rest.length && S.all) parts.push(block('باقي نظارات المحل', cards(rest)));
  if (rest.length && !S.all) {
    const more = el('button', { type: 'button', className: 'btn line more', textContent: `شوف باقي نظارات المحل (${rest.length})` });
    more.onclick = () => {
      S.all = true;
      paintRack();
    };
    parts.push(more);
  }
  rack.replaceChildren(...parts);
}

async function wear(frame, scroll) {
  S.frame = frame;
  for (const b of $('rack').querySelectorAll('.item')) {
    const on = b.dataset.id === frame.id;
    b.setAttribute('aria-pressed', on);
    if (on && scroll) b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
  }
  paintTray();
  try {
    fitter.still = calm.matches;
    await fitter.wear(frame);
    dirty = true;
  } catch (e) {
    console.error(e);
    say(`صورة ${frame.name} ما فتحت، جرّب غيرها`);
  }
}

function paintTray() {
  const f = S.frame;
  if (!f) return;
  const mine = f.id === S.pick?.id;
  const spare = S.order.indexOf(f) < 3;
  $('fBy').textContent = mine ? 'المراية اختارتلك' : spare ? 'بديل عن اختيار المراية' : 'من باقي نظارات المحل';
  $('fBy').classList.toggle('mine', mine);
  $('fName').textContent = f.name;
  $('fPrice').textContent = money(f.price);
  $('fModel').textContent = f.model;
  $('fColor').textContent = f.color;
  const fit = sizeFit(f.meta.w, S.faceMm);
  $('fFit').textContent = fit?.text ?? '';
  $('fFit').dataset.fit = fit?.key ?? '';
  $('fWhy').textContent = reason(S.shape, f.family);
}

function step(d) {
  if (S.phase !== 'try' || !S.order.length) return;
  const i = S.order.findIndex((f) => f.id === S.frame?.id);
  wear(S.order[(i + d + S.order.length) % S.order.length], true);
}
$('next').onclick = () => step(1);
$('prev').onclick = () => step(-1);
addEventListener('keydown', (e) => {
  if (mirror.hidden || document.querySelector('dialog[open]')) return;
  if (e.key === 'ArrowLeft') step(1);
  if (e.key === 'ArrowRight') step(-1);
});
let swipe = null;
stage.addEventListener('pointerdown', (e) => { swipe = e.isPrimary && !e.target.closest('button') ? { x: e.clientX, y: e.clientY } : null; });
stage.addEventListener('pointerup', (e) => {
  if (!swipe || !e.isPrimary) return;
  const dx = e.clientX - swipe.x;
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - swipe.y) * 1.5) step(dx > 0 ? 1 : -1);
  swipe = null;
});

// ---------- photos to compare ----------
/** True once the chosen pair is fully on, not still fading in. */
const settled = () => painted && pose && S.frame && fitter.frame?.id === S.frame.id && performance.now() - fitter.since > 330;
let shooting = false;
$('shoot').onclick = async () => {
  if (shooting) return;
  shooting = true;
  const me = run;
  for (let i = 0; i < 40 && !settled(); i++) await new Promise((r) => { setTimeout(r, 50); });
  shooting = false;
  if (me === run) shoot();
};
function shoot() {
  if (!settled()) {
    say('وقّف قدام الكاميرا');
    return;
  }
  if (S.shots.length >= MAX_SHOTS) {
    openCompare(`صار عندك ${MAX_SHOTS} صور. امسح وحدة عشان تصوّر غيرها.`);
    return;
  }
  const { cx, cy, w } = pose.box;
  const W = Math.min(view.width, w * 1.95);
  const H = Math.min(view.height, W * 1.22);
  const x = Math.min(view.width - W, Math.max(0, cx - W / 2));
  const y = Math.min(view.height - H, Math.max(0, cy - H * .50));
  const c = document.createElement('canvas');
  const k = Math.max(1, 640 / W);
  c.width = Math.round(W * k);
  c.height = Math.round(H * k);
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(view, x, y, W, H, 0, 0, c.width, c.height);
  const src = c.toDataURL('image/jpeg', .92);
  S.shots.push({ src, frame: S.frame, fit: sizeFit(S.frame.meta.w, S.faceMm) });
  $('flash').animate([{ opacity: .85 }, { opacity: 0 }], { duration: calm.matches ? 120 : 380, easing: 'ease-out' });
  paintShots();
  if (!calm.matches) {
    const s = stage.getBoundingClientRect();
    const t = $('openCompare').getBoundingClientRect();
    const fw = s.width * (W / view.width);
    const fh = s.height * (H / view.height);
    const im = el('img', { src, alt: '' });
    im.style.cssText = `position:fixed;z-index:9;left:${s.left + s.width * (x / view.width)}px;top:${s.top + s.height * (y / view.height)}px;width:${fw}px;height:${fh}px;object-fit:cover;border-radius:22px;transform-origin:0 0;pointer-events:none`;
    document.body.append(im);
    const r = im.getBoundingClientRect();
    im.animate(
      [{ transform: 'none' }, { transform: 'scale(.96)', offset: .25 }, { transform: `translate(${t.right - 46 - r.left}px,${t.top + 6 - r.top}px) scale(${34 / fw})`, opacity: .9 }],
      { duration: 560, easing: 'cubic-bezier(.77,0,.175,1)' },
    ).finished.finally(() => im.remove());
  }
}

function paintShots() {
  const n = S.shots.length;
  $('openCompare').hidden = !n;
  $('shotPics').replaceChildren(...S.shots.map((s) => el('img', { src: s.src, alt: '' })));
  $('shotText').textContent = n === 1 ? 'شوف الصورة' : `قارن ${n} صور`.replace('2 صور', 'الصورتين');
}

function openCompare(note) {
  paintCompare();
  document.querySelector('.cmp-top p').textContent = typeof note === 'string' ? note : 'البس نظارتك وشوف على رواق. المس أي صورة عشان تكبر.';
  if (!$('compare').open) $('compare').showModal();
}
$('openCompare').onclick = openCompare;

function paintCompare() {
  const grid = $('cmpGrid');
  delete grid.dataset.big;
  grid.dataset.n = S.shots.length;
  grid.replaceChildren(...S.shots.map((s) => {
    const f = s.frame;
    const pic = el('button', { type: 'button', className: 'pic' }, el('img', { src: s.src, alt: `صورتك بنظارة ${f.name}` }));
    const want = el('button', { type: 'button', className: 'btn main small', textContent: 'بدي هاي' });
    const kill = el('button', { type: 'button', className: 'btn round glass kill', innerHTML: '<svg class="ic"><use href="#i-x"/></svg>' });
    kill.setAttribute('aria-label', `امسح صورة ${f.name}`);
    const card = el('article', { className: 'shot' }, pic,
      el('footer', {}, el('div', {}, el('h3', { textContent: f.name }), el('p', { textContent: [money(f.price), s.fit?.text].filter(Boolean).join('، ') })), want), kill);
    pic.onclick = () => {
      const on = card.classList.toggle('big');
      if (on) grid.dataset.big = '';
      else delete grid.dataset.big;
    };
    want.onclick = () => openStaff(f);
    kill.onclick = () => {
      S.shots = S.shots.filter((x) => x !== s);
      paintShots();
      if (S.shots.length) paintCompare();
      else $('compare').close();
    };
    return card;
  }));
}

// ---------- the staff's sheet ----------
function openStaff(f) {
  $('stPic').src = f.thumb;
  $('stModel').textContent = f.model;
  $('stName').textContent = f.name;
  $('stColor').textContent = f.color || 'غير محدد';
  $('stShelf').textContent = f.shelf || 'غير محدد';
  $('stPrice').textContent = money(f.price);
  $('staff').showModal();
}
$('want').onclick = () => S.frame && openStaff(S.frame);
document.querySelectorAll('[data-close]').forEach((b) => { b.onclick = () => b.closest('dialog').close(); });

// ---------- next customer ----------
function reset() {
  run++;
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  stopCamera();
  cancelAnimationFrame(raf);
  ctx.clearRect(0, 0, view.width, view.height);
  $('cmpGrid').replaceChildren();
  Object.assign(S, { mode: null, shape: 'oval', second: null, faceMm: null, type: 'optical', frame: null, pick: null, all: false, shots: [], order: [] });
  still = null;
  pose = null;
  measure = null;
  morph = null;
  fitter?.take();
  setDial(0);
  paintShots();
  paintType();
  $('start').inert = false;
  dots.start();
  const me = run;
  const done = () => {
    if (me !== run) return;   // the next customer has already started
    mirror.hidden = true;
    $('goCamera').focus({ preventScroll: true, focusVisible: false });
  };
  if (calm.matches) done();
  else mirror.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-out' }).finished.then(done, done);
}
function askFresh() {
  if (!S.shots.length) {
    reset();
    return;
  }
  $('askP').textContent = S.shots.length === 1 ? 'صورة الزبون الحالي بتنمسح.' : 'صور الزبون الحالي كلها بتنمسح.';
  $('ask').showModal();
}
$('fresh').onclick = askFresh;
$('stFresh').onclick = reset;
$('askYes').onclick = reset;

// Nobody at the screen: wipe the last customer's pictures without being asked.
let touched = performance.now();
for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => { touched = performance.now(); }, { passive: true });
setInterval(() => {
  if (mirror.hidden) return;
  const now = performance.now();
  if (now - touched > 180e3 && (S.mode !== 'camera' || now - lastFace > 60e3)) reset();
}, 5000);

// The shop page may have changed the stock in another tab.
async function refresh() {
  paintShop();
  if (S.phase !== 'try' || mirror.hidden) return;
  S.frames = await allFrames();
  paintRack();
  const cur = S.order.find((f) => f.id === S.frame?.id);
  if (cur) {
    S.frame = cur;
    paintTray();
  } else {
    decide();
  }
}
addEventListener('storage', refresh);
document.addEventListener('visibilitychange', () => document.hidden || refresh());
