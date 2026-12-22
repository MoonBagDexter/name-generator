// The studio: controls on one side, the jacket on the other. Every setting is a form field, so ?id=value links can fill it.
const $ = id => document.getElementById(id);
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const form = $('form'), val = id => form.elements[id].value;

// Last value: whether the font draws the long stroke (ـــ) well
const FONTS = [['Amiri', 'Classic', true], ['Ruqaa', 'Handwritten', false], ['Gulzar', 'Flowing', false], ['Rakkas', 'Bold', false]];
const inFont = (name, j) => FONTS[j][2] ? name : name.replace(/ـ/g, '');
const VIEWS = [['front', 'Front'], ['right', 'Right'], ['back', 'Back'], ['left', 'Left'], ['near', 'Close-up']];
const CLOSE = [104, 62, 192];
const SCOPE_COLOURS = ['#8a1d36', 'white', '#2a3f86', '#3a3d44', GY];
const LOOKS = [
  ['Burgundy', {}],
  ['Navy', { sv: 2, ac: 2, as: 4, bk: 1, yc: 1, ft: 3 }],
  ['Ivory', { sv: 1, ac: 0, as: 1, bk: 3, yc: 0, ds: 'wave' }],
  ['Blackout', { sv: 3, ac: 1, as: 4, bk: 4, sc: 1, nc: 4, yc: 1, ys: 1 }],
  ['Steel', { sv: 4, ac: 2, as: 2, bk: 1, yc: 2, ft: 1, ds: 'wave' }],
  ['Old school', { sv: 1, ac: 2, as: 0, bk: 2, sc: 1, nc: 1, yc: 2 }],
];
const DEFAULTS = { ds: 'wrap', cl: 1, ft: 0, as: 0, ac: 0, bk: 0, sc: '', nc: '', sv: 0, ys: 0, yc: 2, oc: 1 };

// ---- controls ----
const field = (title, body, hint) => { const f = make('fieldset', { className: 'f' }, make('legend', { textContent: title }), body); if (hint) f.append(make('p', { textContent: hint })); return f; };
const option = (id, value, label, pic, cls = '') => {
  const input = make('input', { type: 'radio', name: id, value }); input.defaultChecked = String(DEFAULTS[id]) === String(value);
  return make('label', { className: 'o ' + cls }, input, pic, make('span', { textContent: label }));
};
const swatches = (id, title, own) => {
  const box = make('div', { className: 'sw' });
  if (own) box.append(option(id, '', 'Original', make('i'), 'own'));
  PAL.forEach(([n, , cloth], j) => { const i = make('i'); i.style.setProperty('--c', cloth); box.append(option(id, j, n, i)); });
  return field(title, box);
};
const cards = (id, title, items, two) => {
  const box = make('div', { className: 'cards' + (two ? ' two' : '') });
  for (const [value, label] of items) box.append(option(id, value, label, make('div', { className: 'pic' })));
  box.dataset.id = id;
  return field(title, box);
};
const textBox = (id, title, props, hint) => {
  const f = make('div', { className: 'f' }), l = make('label', { textContent: title, htmlFor: id });
  f.append(l, make('input', { type: 'text', id, name: id, autocomplete: 'off', ...props }));
  if (hint) f.append(make('p', { textContent: hint }));
  return f;
};
const looks = make('div', { className: 'cards two' });
const badgeList = make('div', { id: 'badgeList' });
const bf = make('input', { type: 'file', id: 'bf', accept: 'image/*', multiple: true });
const nameBox = textBox('nm', 'Name in Arabic', { maxLength: 18, dir: 'rtl', lang: 'ar', defaultValue: 'عمر' });

const TABS = [
  ['Name', 'front', [nameBox, cards('ft', 'Lettering', FONTS.map(([, n], j) => [j, n]), true), cards('ds', 'Stethoscope', ['wrap', 'wave'].map(k => [k, DES[k][0]]), true), swatches('cl', 'Thread colour')]],
  ['Looks', 'front', [field('Start from a look', looks, 'Keeps your name, year, quote and pictures.')]],
  ['AAST', 'front', [cards('as', 'AAST patch', IDEAS.map((d, j) => [j, d[0]])), swatches('ac', 'Patch colour')]],
  ['Back', 'back', [cards('bk', 'Back design', BACKS.map((d, j) => [j, d[0]])), textBox('qt', 'Your quote', { maxLength: 32, placeholder: 'YOUR QUOTE HERE' }, 'English letters and numbers. Longer quotes are stitched smaller.'), swatches('sc', 'SENIORS colour', true), swatches('nc', '27 colour', true)]],
  ['Sleeves', 'right', [swatches('sv', 'Sleeves, snaps and star'), textBox('yr', 'Birth year', { maxLength: 4, inputMode: 'numeric', defaultValue: '2005' }), cards('ys', 'Year style', YEARS.map((d, j) => [j, d[0]]), true), swatches('yc', 'Year colour')]],
  ['Badges', 'left', [field('Your pictures', make('label', { className: 'file' }, 'Add pictures', make('small', { textContent: 'Up to 5. They stay on your device.' }), bf)), badgeList, swatches('oc', 'Badge outline')]],
];
TABS.forEach(([name, view, kids], i) => {
  const s = make('section', { id: 'tab' + i, hidden: i > 0 }, ...kids); s.setAttribute('role', 'tabpanel');
  $('body').append(s);
  const b = make('button', { type: 'button', textContent: name, onclick() { openTab(i); show(view); } });
  b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === 0); b.setAttribute('aria-controls', s.id);
  $('tabs').append(b);
});
function openTab(i) {
  [...$('tabs').children].forEach((b, j) => { b.setAttribute('aria-selected', i === j); $('tab' + j).hidden = i !== j; });
  $('tabs').children[i].scrollIntoView({ block: 'nearest', inline: 'center' });
  $('body').scrollTop = 0;
  if (TABS[i][0] === 'Looks') drawLooks();
}

// ---- state ----
const pal = id => val(id) === '' ? null : PAL[+val(id)][1];
function readForm() {
  FONT = FONTS[+val('ft')][0];
  FULL = (style(val('nm')) || DICT['عمر']).replace(/[<>&"]/g, '');
  NAME = inFont(FULL, +val('ft'));
  PK = val('ds'); AC = SCOPE_COLOURS[+val('cl')]; AS = +val('as'); AA = pal('ac');
  BK = +val('bk'); SC = pal('sc'); NC = pal('nc'); QT = val('qt').trim() || 'YOUR QUOTE HERE';
  SLV = +val('sv'); SL = PAL[SLV][2]; ST2 = PAL[SLV][1];
  const year = val('yr').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '');
  YR = year.length === 2 || year.length === 4 ? year.slice(-2) : ''; YS = +val('ys'); YC = pal('yc');
  const edge = pal('oc') === W ? '#ffffff' : pal('oc');
  if (edge !== OC) { OC = edge; PICS.forEach(p => p.paint && !p.warn && p.paint(edge)); listBadges(); }
  badgeList.style.setProperty('--sl', SL);
}

// ---- drawing ----
let FULL = NAME, current = 'front', queued = 0, later = 0;
const viewCanvas = $('view');
const paint = (canvas, v, opt) => paintJacket(canvas, v === 'near' ? 'front' : v, { box: v === 'near' ? CLOSE : null, redraw: go, ...opt });
function go() {
  cancelAnimationFrame(queued);
  queued = requestAnimationFrame(() => {
    readForm();
    const size = Math.round(Math.min(1500, Math.max(600, viewCanvas.clientWidth * Math.min(3, devicePixelRatio || 1))));
    if (viewCanvas.width !== size) viewCanvas.width = viewCanvas.height = size;
    paint(viewCanvas, current);
    clearTimeout(later);
    later = setTimeout(drawSmall, 180);
  });
}
function show(v) {
  const turned = v !== current;
  current = v;
  $('hero').classList.toggle('near', v === 'near');
  viewCanvas.setAttribute('aria-label', 'Jacket, ' + VIEWS.find(x => x[0] === v)[1].toLowerCase());
  for (const b of $('views').children) b.setAttribute('aria-pressed', b.dataset.v === v);
  if (turned) { viewCanvas.classList.remove('turn'); void viewCanvas.offsetWidth; viewCanvas.classList.add('turn'); }
  go();
}
const thumbs = VIEWS.map(([v, n]) => {
  const c = make('canvas', { width: 160, height: 160 }), b = make('button', { type: 'button', onclick: () => show(v) }, c, n);
  b.dataset.v = v; b.setAttribute('aria-pressed', v === current); $('views').append(b);
  return [v, c];
});
const svg = (box, inner) => '<svg viewBox="' + box + '" aria-hidden="true">' + inner + '</svg>';
function drawSmall() {
  if (thumbs[0][1].clientWidth) for (const [v, c] of thumbs) paint(c, v, { clean: true });
  const pics = id => [...form.querySelectorAll('[data-id=' + id + '] .pic')];
  pics('ft').forEach((p, j) => { p.classList.add('word'); p.style.fontFamily = FONTS[j][0]; p.textContent = inFont(FULL, j); p.dir = 'rtl'; p.style.fontSize = Math.min(40, 330 / Math.max(5, bare(NAME).length + 2)) + 'px'; });
  pics('ds').forEach((p, j) => { const k = ['wrap', 'wave'][j]; p.innerHTML = svg('-160 -112 320 224', '<g transform="' + fit(k, NAME, 300, 210) + '">' + emb(k, NAME).replaceAll(KO, '#1b1c21') + '</g>'); });
  pics('as').forEach((p, j) => { p.innerHTML = svg('0 0 100 100', patch(j, 50, 50, 96, 96, AA)); });
  pics('bk').forEach((p, j) => { p.innerHTML = svg('104 62 192 240', BACKS[j][2]()); });
  pics('ys').forEach((p, j) => { p.style.background = SL; p.innerHTML = svg('0 0 100 60', YEARS[j][1](50, 30, 48, 0)); });
}

// ---- looks ----
// A look leaves the badge outline alone: that belongs to the person's own pictures
const { oc: _, ...PLAIN } = DEFAULTS;
const setAll = o => { for (const [k, v] of Object.entries(o)) form.elements[k].value = v; };
const design = () => Object.fromEntries(Object.keys(DEFAULTS).map(k => [k, val(k)]));
const lookCanvases = LOOKS.map(([name, o]) => {
  const c = make('canvas', { width: 420, height: 420 });
  looks.append(make('button', { type: 'button', className: 'look', onclick() { setAll({ ...PLAIN, ...o }); show(current); } }, c, name));
  return [c, o];
});
async function drawLooks() {
  await Promise.all(lookCanvases.map(([, o]) => { const u = 'assets/front-' + COLOUR_FILES[o.sv || 0] + '.webp'; picture(u); return IMG[u].ready; }));
  const mine = design();
  for (const [c, o] of lookCanvases) { setAll({ ...PLAIN, ...o }); readForm(); paintJacket(c, 'front'); }
  setAll(mine); readForm();
}

// ---- badges ----
// Shrink each picture so big phone photos stay fast; pictures never leave this page
const load = f => new Promise((ok, no) => {
  const u = URL.createObjectURL(f), m = new Image();
  m.onload = () => {
    const k = Math.min(1, 480 / Math.max(m.width, m.height)), v = canvasOf(m.width * k, m.height * k), g = v.getContext('2d');
    g.drawImage(m, 0, 0, v.width, v.height); URL.revokeObjectURL(u);
    const p = { w: v.width, h: v.height, px: g.getImageData(0, 0, v.width, v.height).data, url: v.toDataURL('image/png') };
    cutout(p); ok(p);
  };
  m.onerror = () => { URL.revokeObjectURL(u); no(); };
  m.src = u;
});
function listBadges(msg = '') {
  const again = () => { listBadges(); go(); };
  badgeList.replaceChildren(...PICS.map((p, i) => {
    const size = make('input', { type: 'range', min: 14, max: 80, value: p.d, oninput() { p.d = +size.value; go(); } });
    const place = make('select', { onchange() {
      // Choosing a taken place swaps the two badges
      const j = +place.value, other = PICS.find(q => q.s === j);
      if (other) other.s = p.s;
      p.s = j; again(); show(SLOTS[j][1]);
    } }, ...SLOTS.map(([n], j) => make('option', { value: j, textContent: n })));
    place.value = p.s;
    const cut = make('input', { type: 'checkbox', checked: !p.off, onchange() { p.off = !cut.checked; again(); } });
    const box = make('div', {},
      make('label', {}, make('span', { textContent: 'Place' }), place),
      make('label', {}, make('span', { textContent: 'Size' }), size),
      make('label', {}, cut, 'Remove background'));
    if (!p.off && p.warn) box.append(make('p', { textContent: p.warn }));
    box.append(make('button', { type: 'button', textContent: 'Delete badge', onclick() { PICS.splice(i, 1); again(); } }));
    return make('div', { className: 'bi' }, make('img', { alt: 'Badge ' + (i + 1), src: p.off ? p.url : p.cut }), box);
  }));
  if (msg) badgeList.append(make('p', { textContent: msg }));
}
bf.onchange = async () => {
  const files = [...bf.files], room = 5 - PICS.length;
  let bad = 0;
  for (const f of files.slice(0, room)) try { PICS.push(Object.assign(await load(f), { s: SLOTS.findIndex((_, j) => !PICS.some(q => q.s === j)), d: 58 })); } catch { bad++; }
  bf.value = '';
  listBadges([bad ? 'One of the pictures could not be opened. Try a JPG or PNG.' : '', files.length > room ? 'All 5 places are full. Delete a badge to add another.' : ''].join(' ').trim());
  go();
};

// ---- saving and sharing ----
async function save(canvas, name) {
  const blob = await new Promise(ok => canvas.toBlob(ok, 'image/png')), file = new File([blob], name, { type: 'image/png' });
  // On a phone the share sheet can save straight to Photos
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = make('a', { href: URL.createObjectURL(blob), download: name });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
async function jacketSheet() {
  const views = ['front', 'back', 'right', 'left'];
  await Promise.all([...views.flatMap(v => [photoOf(v), foldsOf(v)]), 'assets/chenille.webp', 'assets/satin.webp'].map(u => { picture(u); return IMG[u].ready; }));
  readForm();
  const S = 1200, sheet = canvasOf(S * 2, S * 2), c = sheet.getContext('2d'), g = c.createLinearGradient(0, 0, 0, S * 2);
  g.addColorStop(0, '#eef1f4'); g.addColorStop(1, '#cfd6de'); c.fillStyle = g; c.fillRect(0, 0, S * 2, S * 2);
  views.forEach((v, i) => { const one = canvasOf(S, S); paintJacket(one, v, { clean: true }); c.drawImage(one, (i % 2) * S, (i >> 1) * S); });
  return sheet;
}
$('dj').onclick = async e => { const b = e.currentTarget; b.disabled = true; try { await save(await jacketSheet(), 'jacket-' + bare(NAME) + '.png'); } finally { b.disabled = false; } };
$('dl').onclick = () => { readForm(); const c = canvasOf(1920, 1344); paintName(c); save(c, 'name-' + bare(NAME) + '.png'); };
$('cp').onclick = async e => {
  const b = e.currentTarget, q = new URLSearchParams({ nm: val('nm'), yr: val('yr'), ...design() });
  if (val('qt').trim()) q.set('qt', val('qt').trim());
  const link = location.origin + location.pathname + '?' + q;
  try { await navigator.clipboard.writeText(link); b.textContent = 'Copied'; } catch { history.replaceState(null, '', '?' + q); b.textContent = 'In address bar'; }
  setTimeout(() => { b.textContent = 'Copy link'; }, 1800);
};

// ---- start ----
for (const [k, v] of new URLSearchParams(location.search)) {
  const f = form.elements[k];
  if (!f || k === 'bf') continue;
  if (f instanceof RadioNodeList && ![...f].some(r => r.value === v)) continue;
  f.value = v;
}
form.oninput = e => { if (e.target.type !== 'range' && e.target !== bf) go(); };
form.onsubmit = e => e.preventDefault();
let startX = null;
$('hero').onpointerdown = e => { startX = e.clientX; };
$('hero').onpointerup = e => {
  if (startX === null) return;
  const dx = e.clientX - startX; startX = null;
  if (Math.abs(dx) < 45) return;
  const i = VIEWS.findIndex(x => x[0] === current), n = VIEWS.length - 1;
  show(VIEWS[((i < n ? i : 0) + (dx < 0 ? 1 : n - 1)) % n][0]);
};
$('hero').onpointercancel = () => { startX = null; };
addEventListener('resize', go);
go();
Promise.all([...FONTS.map(([f]) => document.fonts.load('200px ' + f, 'عمر')), document.fonts.load('40px Graduate')]).finally(go);
