// Paints a jacket view: photo, then each patch as layers of felt and thread, shaded by the folds of the cloth.
const IMG = {};
const picture = (url, done) => {
  if (!IMG[url]) {
    const im = new Image();
    IMG[url] = { im, ready: new Promise(ok => { im.onload = () => { IMG[url].ok = true; ok(im); }; im.onerror = () => ok(null); }) };
    im.src = url;
  }
  if (done && !IMG[url].ok) IMG[url].ready.then(im => im && done());
  return IMG[url].ok ? IMG[url].im : null;
};
const COLOUR_FILES = ['burgundy', 'white', 'navy', 'black', 'gray'];
const photoOf = v => 'assets/' + (v === 'left' ? 'right' : v) + '-' + COLOUR_FILES[SLV] + '.webp';
const foldsOf = v => 'assets/' + (v === 'left' ? 'right' : v) + '-folds.webp';

const canvasOf = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });

const artOf = v => {
  if (v === 'front') return omar() + aast() + YEAR(77, 150, 22, 10) + badges('front');
  if (v === 'back') return BACK() + YEAR(323, 150, 22, -10) + badges('back');
  if (v === 'right') return YEAR(195, 136, 54, 0) + badges('right');
  return badges('left');
};

const host = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
host.setAttribute('style', 'position:absolute;left:-9999px;top:0;width:400px;height:400px');
host.setAttribute('aria-hidden', 'true');
document.body.append(host);

const INHERIT = { fill: '#000', stroke: 'none', 'stroke-width': 1, 'stroke-linecap': 'butt', 'stroke-linejoin': 'miter', 'stroke-miterlimit': 4 };

// Flatten one patch into paint steps: { el, m, kind, colour, s }
function stepsOf(el, m, s, out) {
  const own = el.transform.baseVal.consolidate();
  const mm = own ? m.multiply(DOMMatrix.fromMatrix(own.matrix)) : m;
  const st = { ...s };
  for (const k in INHERIT) if (el.hasAttribute(k)) st[k] = el.getAttribute(k);
  if (el.tagName === 'g') { for (const c of el.children) stepsOf(c, mm, st, out); return out; }
  if (el.tagName === 'image') { out.push({ el, m: mm, kind: 'image', s: st }); return out; }
  const kinds = el.getAttribute('paint-order') === 'stroke' ? ['stroke', 'fill'] : ['fill', 'stroke'];
  for (const kind of kinds) if (st[kind] !== 'none') out.push({ el, m: mm, kind, colour: st[kind], s: st, w: +(el.dataset.w || (st.stroke === 'none' ? 0 : st['stroke-width'])) });
  return out;
}

function drawStep(c, step, base, redraw) {
  const { el, m, kind, s } = step, n = k => +(el.getAttribute(k) || 0);
  c.save();
  c.setTransform(base.multiply(m));
  if (kind === 'image') {
    const im = picture(el.getAttribute('href'), redraw);
    if (im) {
      const k = Math.min(n('width') / im.naturalWidth, n('height') / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
      c.drawImage(im, n('x') + (n('width') - w) / 2, n('y') + (n('height') - h) / 2, w, h);
    }
    c.restore();
    return;
  }
  c.fillStyle = c.strokeStyle = step.colour;
  c.lineWidth = s['stroke-width']; c.lineCap = s['stroke-linecap']; c.lineJoin = s['stroke-linejoin']; c.miterLimit = s['stroke-miterlimit'];
  if (el.hasAttribute('stroke-dasharray')) c.setLineDash(el.getAttribute('stroke-dasharray').split(/[ ,]+/).map(Number));
  if (el.tagName === 'text') {
    c.font = (el.getAttribute('font-weight') || 400) + ' ' + el.getAttribute('font-size') + 'px ' + (el.getAttribute('font-family') || 'system-ui');
    c.textAlign = 'center'; c.direction = el.getAttribute('direction') || 'ltr';
    c[kind + 'Text'](el.textContent, n('x'), n('y'));
  } else {
    let p;
    if (el.tagName === 'path') p = new Path2D(el.getAttribute('d'));
    else {
      p = new Path2D();
      if (el.tagName === 'rect') p.rect(n('x'), n('y'), n('width'), n('height'));
      else p.ellipse(n('cx'), n('cy'), n('rx') || n('r'), n('ry') || n('r'), 0, 0, 7);
    }
    if (kind === 'fill') c.fill(p, el.getAttribute('fill-rule') || s['fill-rule'] || 'nonzero'); else c.stroke(p);
  }
  c.restore();
}

const tiles = {};
function weave(name, size) {
  const key = name + Math.round(size);
  if (tiles[key]) return tiles[key];
  const im = picture('assets/' + name + '.webp');
  if (!im) return null;
  const t = canvasOf(size, size);
  t.getContext('2d').drawImage(im, 0, 0, t.width, t.height);
  return tiles[key] = t;
}

// One layer of cloth or thread: texture inside, light on the upper left edge, shade on the lower right
function emboss(layer, tex, d) {
  const c = layer.getContext('2d'), { width: w, height: h } = layer;
  const shape = canvasOf(w, h); shape.getContext('2d').drawImage(layer, 0, 0);
  c.globalCompositeOperation = 'source-atop';
  if (tex) { c.fillStyle = c.createPattern(tex, 'repeat'); c.fillRect(0, 0, w, h); }
  for (const [col, sign, a] of [['#fff', 1, .2], ['#000', -1, .3]]) for (const q of [d, d * 2]) {
    const rim = canvasOf(w, h), r = rim.getContext('2d');
    r.fillStyle = col; r.fillRect(0, 0, w, h);
    r.globalCompositeOperation = 'destination-out'; r.drawImage(shape, sign * q, sign * q);
    c.globalAlpha = a; c.drawImage(rim, 0, 0);
  }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}

function patchOnto(c, el, base, unit, folds, view, opt) {
  const flat = el.dataset.flat, steps = stepsOf(el, new DOMMatrix(), INHERIT, []);
  if (!steps.length) return;
  if (flat) { if (!opt.clean) steps.forEach(s => drawStep(c, s, base, opt.redraw)); return; }
  // Work only on the patch's own area
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  el.replaceWith(g); g.append(el);
  const b = g.getBBox();
  const pad = 3 + Math.max(...steps.map(s => s.kind === 'stroke' ? s.s['stroke-width'] * Math.hypot(s.m.a, s.m.b) : 0));
  const p0 = base.transformPoint(new DOMPoint(b.x - pad, b.y - pad)), x0 = Math.floor(p0.x), y0 = Math.floor(p0.y);
  const w = (b.width + 2 * pad) * unit, h = (b.height + 2 * pad) * unit;
  const local = new DOMMatrix([1, 0, 0, 1, -x0, -y0]).multiply(base);
  const thread = el.dataset.k === 'thread', image = steps[0].kind === 'image', small = b.height < 34;
  const top = Math.min(...steps.map(s => s.w ?? 0));
  const patch = canvasOf(w, h), pc = patch.getContext('2d');
  // Steps that share a colour and a height are one piece of cloth
  const runs = [];
  for (const s of steps) {
    const erase = thread && s.colour === KO, last = runs.at(-1);
    if (last && last.colour === s.colour && last.erase === erase && (last.w === s.w || thread)) last.steps.push(s);
    else runs.push({ colour: s.colour, erase, w: s.w, steps: [s] });
  }
  for (const run of runs) {
    const layer = canvasOf(w, h), lc = layer.getContext('2d');
    run.steps.forEach(s => drawStep(lc, s, local, opt.redraw));
    if (run.erase) { pc.globalCompositeOperation = 'destination-out'; pc.drawImage(layer, 0, 0); pc.globalCompositeOperation = 'source-over'; continue; }
    const plush = !thread && !small && run.w <= top;
    if (!image) emboss(layer, plush ? weave('chenille', unit * 40) : weave('satin', unit * 26), Math.max(.5, unit * (plush ? .28 : .16)));
    pc.save();
    pc.shadowColor = 'rgba(0,0,0,.55)'; pc.shadowBlur = unit * .5; pc.shadowOffsetY = unit * .25;
    pc.drawImage(layer, 0, 0);
    pc.restore();
  }
  if (folds) {
    pc.globalCompositeOperation = 'source-atop';
    pc.setTransform(new DOMMatrix([1, 0, 0, 1, -x0, -y0]).multiply(base));
    if (view === 'left') { pc.translate(400, 0); pc.scale(-1, 1); }
    pc.drawImage(folds, 0, 0, 400, 400);
  }
  c.save();
  c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = unit * 1.6; c.shadowOffsetX = unit * .35; c.shadowOffsetY = unit * .8;
  c.drawImage(patch, x0, y0);
  c.restore();
}

// box = the part of the 400 x 400 jacket to show. clean = leave out the "UPPER / MIDDLE" place markers
function paintJacket(canvas, view, opt = {}) {
  const [bx, by, bs] = opt.box || [0, 0, 400], unit = canvas.width / bs;
  const photo = picture(photoOf(view), opt.redraw), folds = picture(foldsOf(view), opt.redraw);
  picture('assets/chenille.webp', opt.redraw); picture('assets/satin.webp', opt.redraw);
  if (!photo) return false;
  const back = canvasOf(canvas.width, canvas.width), c = back.getContext('2d');
  c.imageSmoothingQuality = 'high';
  const base = new DOMMatrix([unit, 0, 0, unit, -bx * unit, -by * unit]);
  c.save(); c.setTransform(base);
  if (view === 'left') { c.translate(400, 0); c.scale(-1, 1); }
  c.drawImage(photo, 0, 0, 400, 400); c.restore();
  host.innerHTML = artOf(view);
  for (const el of [...host.children]) patchOnto(c, el, base, unit, folds, view, opt);
  host.innerHTML = '';
  const out = canvas.getContext('2d');
  out.clearRect(0, 0, canvas.width, canvas.height);
  out.drawImage(back, 0, 0);
  return true;
}

// The name alone, flat, for the embroiderer
function paintName(canvas) {
  const c = canvas.getContext('2d');
  c.fillStyle = KO; c.fillRect(0, 0, canvas.width, canvas.height);
  host.innerHTML = '<g transform="' + fit(PK, NAME, 288, 196) + '">' + emb(PK, NAME) + '</g>';
  const k = canvas.width / 320, base = new DOMMatrix([k, 0, 0, k, canvas.width / 2, canvas.height / 2]);
  stepsOf(host.firstChild, new DOMMatrix(), INHERIT, []).forEach(s => drawStep(c, s, base));
  host.innerHTML = '';
}
