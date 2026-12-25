import { FAMILIES } from './catalog.js';
import { addFrame, allFrames, editFrame, removeFrame, restoreDemo, setShopName, settings } from './store.js';
import { cutout, metaOf, blobOf } from './cutout.js';
import { drawAvatar, headOf } from './avatar.js';
import { Fitter } from './fitter.js';

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};
let timer;
function toast(t) {
  $('toast').textContent = t;
  $('toast').classList.add('on');
  clearTimeout(timer);
  timer = setTimeout(() => $('toast').classList.remove('on'), 2600);
}
const digits = (s) => s.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,،]/g, '.').trim();
const readPrice = (s) => {
  const n = Number(digits(s));
  return digits(s) !== '' && Number.isFinite(n) && n >= 0 && n < 100000 ? Math.round(n * 100) / 100 : null;
};
document.querySelectorAll('[data-close]').forEach((b) => { b.onclick = () => b.closest('dialog').close(); });

$('shop').value = settings().shop;
$('shop').onchange = (e) => {
  setShopName(e.target.value);
  toast('انحفظ اسم المحل');
};

// ---------- the stock ----------
async function paint() {
  const frames = await allFrames();
  const live = frames.filter((f) => f.stock).length;
  $('count').textContent = frames.length ? `${live} متوفرة من أصل ${frames.length}` : '';
  $('list').replaceChildren(...frames.map(row));
  if (!frames.length) $('list').append(el('li', { className: 'empty', textContent: 'ما في نظارات بعد. ضيف أول نظارة بصورتها وسعرها، والمراية بتبلش تختار منها.' }));
  const s = settings();
  $('restore').hidden = !Object.keys(s.edits).length && !s.removed.length;
}

function row(f) {
  const price = el('input', { value: f.price, inputMode: 'decimal', dir: 'ltr' });
  price.onchange = async () => {
    const n = readPrice(price.value);
    if (n === null) {
      price.value = f.price;
      toast('السعر لازم يكون رقم');
      return;
    }
    f.price = price.value = n;
    await editFrame(f, { price: n });
    $('restore').hidden = f.own && $('restore').hidden;
    toast(`انحفظ سعر ${f.name}`);
  };
  const shelf = el('input', { value: f.shelf ?? '', maxLength: 30 });
  shelf.onchange = async () => {
    await editFrame(f, { shelf: shelf.value.trim() });
    $('restore').hidden = f.own && $('restore').hidden;
    toast(`انحفظ مكان ${f.name}`);
  };
  const word = el('span', { textContent: f.stock ? 'متوفرة' : 'خلصت' });
  const sw = el('button', { type: 'button', className: 'switch' }, el('i'), word);
  sw.setAttribute('role', 'switch');
  sw.setAttribute('aria-checked', f.stock);
  sw.setAttribute('aria-label', `${f.name} متوفرة بالمحل`);
  const kill = el('button', { type: 'button', className: 'btn round quiet kill', innerHTML: '<svg class="ic" viewBox="0 0 24 24"><path d="M5 7h14M10 7V5h4v2m-7 0 .8 12h8.400L17 7m-7 4v5m4-5v5"/></svg>'.replace('8.400', '8.4') });
  kill.setAttribute('aria-label', `احذف ${f.name}`);
  const li = el('li', { className: `line-item${f.stock ? '' : ' out'}` },
    el('img', { src: f.thumb, alt: '', loading: 'lazy' }),
    el('div', { className: 'who' }, el('h2', { textContent: f.name }), el('p', {}, el('bdi', { textContent: f.model }), `، ${FAMILIES[f.family] ?? ''}، ${f.type === 'sun' ? 'شمسية' : 'نظر'}`)),
    el('div', { className: 'cells' },
      el('label', { className: 'cell' }, 'السعر بالدينار', price),
      el('label', { className: 'cell' }, 'المكان', shelf),
      sw),
    kill);
  sw.onclick = async () => {
    f.stock = !f.stock;
    sw.setAttribute('aria-checked', f.stock);
    word.textContent = f.stock ? 'متوفرة' : 'خلصت';
    li.classList.toggle('out', !f.stock);
    await editFrame(f, { stock: f.stock });
    const all = await allFrames();
    $('count').textContent = `${all.filter((x) => x.stock).length} متوفرة من أصل ${all.length}`;
    if (!f.own) $('restore').hidden = false;
  };
  kill.onclick = () => {
    $('askT').textContent = `نحذف ${f.name}؟`;
    $('askP').textContent = f.own ? 'بتنحذف صورتها وبياناتها من هالجهاز وما بترجع. إذا بس خلصت، سكّرها بدل ما تحذفها.' : 'هاي نظارة تجريبية، وبتقدر ترجّعها من آخر الصفحة.';
    $('askYes').onclick = async () => {
      await removeFrame(f);
      $('ask').close();
      await paint();
      toast(`انحذفت ${f.name}`);
    };
    $('ask').showModal();
  };
  return li;
}
$('restore').onclick = async () => {
  restoreDemo();
  await paint();
  toast('رجعت النظارات التجريبية');
};

// ---------- adding one ----------
let cut = null;
let fitter = null;
const tryCtx = $('try').getContext('2d');
for (const [id, name] of Object.entries(FAMILIES)) $('n-family').append(el('option', { value: id, textContent: name }));

const width = () => {
  const n = Number(digits($('n-width').value));
  return n >= 100 && n <= 170 ? n : null;
};

let looks = 0;
async function look() {
  const { width: W, height: H } = $('try');
  const pose = drawAvatar(tryCtx, W, H, headOf('oval'), 'short');
  if (!cut) return;
  const me = ++looks;
  try {
    fitter ??= new Fitter();
  } catch {
    $('picErr').textContent = 'المتصفح ما بيقدر يعرض النظارة على الوجه، بس بتقدر تحفظها.';
    return;
  }
  fitter.still = true;
  const frame = { id: cut.id, meta: metaOf(cut, width() ?? 140, Number($('lift').value)), front: cut.urls[0], mask: cut.urls[1], thumb: cut.urls[2] };
  await fitter.wear(frame);
  if (me !== looks) return;
  drawAvatar(tryCtx, W, H, headOf('oval'), 'short');
  tryCtx.drawImage(fitter.render(W, H, pose), 0, 0);
}

function dropCut() {
  cut?.urls.forEach((u) => URL.revokeObjectURL(u));
  cut = null;
}

$('add').onclick = () => {
  dropCut();
  $('form').querySelector('form').reset();
  $('form').querySelectorAll('.err').forEach((e) => { e.textContent = ''; });
  $('liftBox').hidden = true;
  $('picTip').hidden = false;
  $('picText').textContent = 'اختار صورة النظارة';
  look();
  $('form').showModal();
};
$('form').onclose = dropCut;

const PIC_ERRORS = {
  small: 'الصورة صغيرة كثير. اختار صورة أوضح.',
  empty: 'ما قدرنا نميّز النظارة عن الخلفية. صوّرها على ورقة بيضا وجرّب كمان مرة.',
  background: 'الخلفية مش سادة أو النظارة طالعة من طرف الصورة. اترك مسافة حواليها وجرّب كمان مرة.',
};
$('pic').onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  $('picErr').textContent = '';
  $('picText').textContent = 'بنشيل الخلفية';
  try {
    const c = await cutout(file);
    const blobs = await Promise.all([c.front, c.mask, c.thumb].map(blobOf));
    dropCut();
    cut = { ...c, id: `new-${Date.now()}`, blobs, urls: blobs.map((b) => URL.createObjectURL(b)) };
    $('liftBox').hidden = false;
    $('picTip').hidden = true;
    $('picText').textContent = 'غيّر الصورة';
    await look();
  } catch (err) {
    console.warn(err);
    $('picErr').textContent = PIC_ERRORS[err.message] ?? 'الصورة ما فتحت. جرّب صورة JPG أو PNG.';
    $('picText').textContent = cut ? 'غيّر الصورة' : 'اختار صورة النظارة';
  }
};
$('form').addEventListener('input', (e) => {
  const err = e.target.closest('.field')?.querySelector('.err');
  if (err) err.textContent = '';
});
$('lift').oninput = look;
$('n-width').oninput = () => width() && look();

$('form').querySelector('form').onsubmit = async (e) => {
  e.preventDefault();
  const wrong = [];
  const need = (id, ok, text) => {
    const i = $(id);
    i.parentElement.querySelector('.err').textContent = ok ? '' : text;
    if (!ok) wrong.push(i);
  };
  const name = $('n-name').value.trim();
  const model = $('n-model').value.trim();
  const price = readPrice($('n-price').value);
  need('n-name', name, 'اكتب اسم للنظارة');
  need('n-model', model, 'اكتب رقم الموديل');
  need('n-price', price !== null, 'اكتب السعر رقم');
  need('n-width', width(), 'العرض بين 100 و170 ملم');
  $('picErr').textContent = cut ? '' : 'اختار صورة النظارة أول';
  if (!cut) wrong.unshift($('pic'));
  if (wrong.length) {
    wrong[0].focus();
    return;
  }
  $('save').disabled = true;
  try {
    await addFrame({
      name, model, price, shelf: $('n-shelf').value.trim(), color: $('n-color').value.trim(),
      family: $('n-family').value, type: $('n-type').value,
      meta: metaOf(cut, width(), Number($('lift').value)),
      frontBlob: cut.blobs[0], maskBlob: cut.blobs[1], thumbBlob: cut.blobs[2],
    });
    $('form').close();
    await paint();
    toast(`انضافت ${name}، وصارت المراية تختار منها`);
  } catch (err) {
    console.error(err);
    $('picErr').textContent = 'ما انحفظت النظارة. ممكن ذاكرة المتصفح مليانة أو مفتوح بوضع خاص.';
  } finally {
    $('save').disabled = false;
  }
};

paint();
