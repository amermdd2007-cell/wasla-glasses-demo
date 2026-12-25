import { FAMILIES } from './catalog.js';
import { addFrame, allFrames, backupDone, editFrame, makeBackup, readBackup, removeFrame, restoreDemo, setShopName, settings, sized, useBackup } from './store.js';
import { cutout, metaOf, blobOf } from './cutout.js';
import { drawAvatar, headOf } from './avatar.js';
import { Fitter } from './fitter.js';
import { changeCode, guard, hasCode } from './lock.js';
import { register } from './offline.js';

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
  paintCare();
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
  paintCare();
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
    paintCare();
    toast(`انحفظ سعر ${f.name}`);
  };
  const shelf = el('input', { value: f.shelf ?? '', maxLength: 30 });
  shelf.onchange = async () => {
    await editFrame(f, { shelf: shelf.value.trim() });
    $('restore').hidden = f.own && $('restore').hidden;
    f.shelf = shelf.value.trim();
    paintCare();
    toast(`انحفظ مكان ${f.name}`);
  };
  const word = el('span', { textContent: f.stock ? 'متوفرة' : 'خلصت' });
  const sw = el('button', { type: 'button', className: 'switch' }, el('i'), word);
  sw.setAttribute('role', 'switch');
  sw.setAttribute('aria-checked', f.stock);
  sw.setAttribute('aria-label', `${f.name} متوفرة بالمحل`);
  const kill = el('button', { type: 'button', className: 'btn round quiet kill', innerHTML: '<svg class="ic" viewBox="0 0 24 24"><path d="M5 7h14M10 7V5h4v2m-7 0 .8 12h8.400L17 7m-7 4v5m4-5v5"/></svg>'.replace('8.400', '8.4') });
  kill.setAttribute('aria-label', `احذف ${f.name}`);
  const edit = el('button', { type: 'button', className: 'btn small line edit', textContent: 'عدّل' });
  edit.setAttribute('aria-label', `عدّل ${f.name}`);
  edit.onclick = () => openForm(f);
  const li = el('li', { className: `line-item${f.stock ? '' : ' out'}` },
    el('img', { src: f.thumb, alt: '', loading: 'lazy' }),
    el('div', { className: 'who' }, el('h2', { textContent: f.name }), el('p', {}, el('bdi', { textContent: f.model }), `، ${FAMILIES[f.family] ?? ''}، ${f.type === 'sun' ? 'شمسية' : 'نظر'}`)),
    el('div', { className: 'cells' },
      el('label', { className: 'cell' }, 'السعر بالدينار', price),
      el('label', { className: 'cell' }, 'المكان', shelf),
      sw),
    edit, kill);
  sw.onclick = async () => {
    f.stock = !f.stock;
    sw.setAttribute('aria-checked', f.stock);
    word.textContent = f.stock ? 'متوفرة' : 'خلصت';
    li.classList.toggle('out', !f.stock);
    await editFrame(f, { stock: f.stock });
    const all = await allFrames();
    $('count').textContent = `${all.filter((x) => x.stock).length} متوفرة من أصل ${all.length}`;
    if (!f.own) $('restore').hidden = false;
    paintCare();
  };
  kill.onclick = () => {
    $('askT').textContent = `نحذف ${f.name}؟`;
    $('askP').textContent = f.own ? 'بتنحذف صورتها وبياناتها من هالجهاز وما بترجع. إذا بس خلصت، سكّرها بدل ما تحذفها.' : 'هاي نظارة تجريبية، وبتقدر ترجّعها من آخر الصفحة.';
    $('askYes').textContent = 'احذفها';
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

// ---------- adding or changing one ----------
let cut = null;         // the new picture, once it is cut out
let editing = null;     // the frame being changed, or null for a new one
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
  if (!cut && !editing) return;
  const me = ++looks;
  try {
    fitter ??= new Fitter();
  } catch {
    $('picErr').textContent = 'المتصفح ما بيقدر يعرض النظارة على الوجه، بس بتقدر تحفظها.';
    return;
  }
  fitter.still = true;
  const frame = !cut ? { ...editing, meta: sized(editing.meta, width() ?? editing.meta.w, Number($('lift').value)) } : { id: cut.id, meta: metaOf(cut, width() ?? 140, Number($('lift').value)), front: cut.urls[0], mask: cut.urls[1], thumb: cut.urls[2] };
  await fitter.wear(frame);
  if (me !== looks) return;
  drawAvatar(tryCtx, W, H, headOf('oval'), 'short');
  tryCtx.drawImage(fitter.render(W, H, pose), 0, 0);
}

function dropCut() {
  cut?.urls.forEach((u) => URL.revokeObjectURL(u));
  cut = null;
}

function openForm(f) {
  dropCut();
  looks++;
  editing = f;
  $('form').querySelector('form').reset();
  $('form').querySelectorAll('.err').forEach((e) => { e.textContent = ''; });
  $('formT').textContent = f ? `عدّل ${f.name}` : 'ضيف نظارة';
  $('save').textContent = f ? 'احفظ التعديل' : 'احفظ النظارة';
  $('liftBox').hidden = !f;
  $('picTip').hidden = !!f;
  $('picText').textContent = f ? 'غيّر الصورة' : 'اختار صورة النظارة';
  if (f) {
    for (const [id, v] of Object.entries({ name: f.name, model: f.model, price: f.price, shelf: f.shelf ?? '', color: f.color ?? '', width: Math.round(f.meta.w), family: f.family, type: f.type })) $(`n-${id}`).value = v;
    $('lift').value = f.meta.lift ?? 0;
  }
  look();
  $('form').showModal();
}
$('add').onclick = () => openForm(null);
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
    $('picText').textContent = cut || editing ? 'غيّر الصورة' : 'اختار صورة النظارة';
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
  $('picErr').textContent = cut || editing ? '' : 'اختار صورة النظارة أول';
  if (!cut && !editing) wrong.unshift($('pic'));
  if (wrong.length) {
    wrong[0].focus();
    return;
  }
  $('save').disabled = true;
  try {
    const f = editing;
    const lift = Number($('lift').value);
    const words = {
      name, model, price, shelf: $('n-shelf').value.trim(), color: $('n-color').value.trim(),
      family: $('n-family').value, type: $('n-type').value,
    };
    const picture = cut && {
      meta: metaOf(cut, width(), lift),
      frontBlob: cut.blobs[0], maskBlob: cut.blobs[1], thumbBlob: cut.blobs[2],
    };
    if (!f) {
      await addFrame({ ...words, ...picture });
    } else if (f.own) {
      await editFrame(f, picture ? { ...words, ...picture, rev: Date.now() } : { ...words, meta: sized(f.meta, width(), lift) });
    } else if (picture) {
      // a demo frame with the shop's own picture becomes the shop's own frame
      await addFrame({ ...words, ...picture, stock: f.stock });
      await removeFrame(f);
    } else {
      await editFrame(f, { ...words, width: width(), lift });
    }
    $('form').close();
    await paint();
    toast(f ? `انحفظت ${name}` : `انضافت ${name}، وصارت المراية تختار منها`);
  } catch (err) {
    console.error(err);
    $('picErr').textContent = 'ما انحفظت النظارة. ممكن ذاكرة المتصفح مليانة أو مفتوح بوضع خاص.';
  } finally {
    $('save').disabled = false;
  }
};

// ---------- backup and staff code ----------
function paintCare() {
  const { backup, changed } = settings();
  const day = new Date(backup).toLocaleDateString('ar-JO-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
  $('backupState').textContent = !backup ? 'ما نزّلت ولا نسخة لسا.' : changed > backup ? `آخر نسخة: ${day}. في تعديلات بعدها.` : `آخر نسخة: ${day}. كل شي محفوظ فيها.`;
  $('backupState').classList.toggle('due', changed > backup);
  $('codeP').textContent = hasCode() ? 'الصفحة بتنقفل لحالها بعد 5 دقايق بدون استعمال.' : 'الصفحة مفتوحة لأي حدا. اعمل رمز عشان ما يفتحها الزبون.';
  $('code').textContent = hasCode() ? 'غيّر الرمز' : 'اعمل رمز';
}
$('code').onclick = changeCode;

$('backup').onclick = async () => {
  try {
    const u = URL.createObjectURL(await makeBackup());
    el('a', { href: u, download: `nazarat-${new Date().toLocaleDateString('en-CA')}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(u), 60e3);
    backupDone();
    paintCare();
    toast('نزلت النسخة على الجهاز');
  } catch (e) {
    console.error(e);
    toast('ما قدرنا نعمل النسخة، جرّب كمان مرة');
  }
};

$('bring').onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  let b;
  try {
    b = await readBackup(file);
  } catch (err) {
    console.warn(err);
    toast('هالملف مش نسخة من المراية');
    return;
  }
  $('askT').textContent = 'نرجّع هالنسخة؟';
  $('askP').textContent = `فيها ${b.frames.length} من نظاراتك المضافة، مع الأسعار والأماكن وقتها. الأسعار الحالية بتتغيّر للي بالنسخة، والنظارات اللي ضفتها بعدها بتضل.`;
  $('askYes').textContent = 'رجّعها';
  $('askYes').onclick = async () => {
    $('ask').close();
    try {
      await useBackup(b);
      $('shop').value = settings().shop;
      await paint();
      toast('رجعت النسخة');
    } catch (err) {
      console.error(err);
      toast('ما رجعت النسخة. ممكن ذاكرة المتصفح مليانة');
    }
  };
  $('ask').showModal();
};

register();
guard(() => {
  $('page').hidden = false;
  paint();
});
