// language: JavaScript, file: public/app.js
const SVG_NS = 'http://www.w3.org/2000/svg';
const socket = io();

function el(tag, attrs = {}, parent = null) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) n.setAttribute(k, v);
  }
  if (parent) parent.appendChild(n);
  return n;
}
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(20261228);
const rand = () => rng();

const CX = 500, TOP_Y = 340, BOT_Y = 1495;
const halfW = (t) => 28 + 300 * Math.pow(t, 0.92);
const yAt = (t) => TOP_Y + (BOT_Y - TOP_Y) * t;

const treeLayer = document.getElementById('treeLayer');
const dynGifts = document.getElementById('dynamic-gifts');
const topStar = document.getElementById('topStar');
let dyn = null;

/* ---------- أوراق الشجرة ---------- */
function buildFoliage() {
  const g = el('g', {}, treeLayer);
  el('ellipse', { cx: CX, cy: BOT_Y + 4, rx: halfW(1) + 26, ry: 24, fill: '#000', opacity: 0.35 }, g);

  const tiers = 13;
  for (let i = 0; i < tiers; i++) {
    const t0 = i / tiers, t1 = (i + 1) / tiers;
    const yT = yAt(t0) - (i === 0 ? 12 : 18);
    const yB = yAt(t1) + 22;
    const hw = halfW(t1) + 6;
    const segs = 9;

    let d = `M ${CX} ${yT} L ${CX - hw} ${yB}`;
    let rim = `M ${CX - hw} ${yB}`;
    const tips = [];
    for (let k = 0; k < segs; k++) {
      const x0 = CX - hw + (2 * hw) * k / segs;
      const x1 = CX - hw + (2 * hw) * (k + 1) / segs;
      const xm = (x0 + x1) / 2;
      const droop = 22 + (k % 2) * 12;
      d += ` Q ${xm} ${yB + droop} ${x1} ${yB}`;
      rim += ` Q ${xm} ${yB + droop} ${x1} ${yB}`;
      tips.push([xm, yB + droop * 0.82]);
    }
    d += ` L ${CX} ${yT} Z`;

    // ظل أسفل الطبقة
    el('path', { d, fill: '#021108', opacity: 0.55, transform: 'translate(0 15)' }, g);
    // جسم الطبقة
    el('path', { d, fill: 'url(#foliage)' }, g);
    // إضاءة حافة من فوق
    el('path', { d: `M ${CX} ${yT + 8} L ${CX - hw * 0.36} ${yB - 28}`, stroke: '#68db90', 'stroke-width': 2, opacity: 0.22, fill: 'none' }, g);
    el('path', { d: `M ${CX} ${yT + 8} L ${CX + hw * 0.36} ${yB - 28}`, stroke: '#68db90', 'stroke-width': 2, opacity: 0.15, fill: 'none' }, g);
    // حافة الأغصان
    el('path', { d: rim, fill: 'none', stroke: '#57cd80', 'stroke-width': 2.2, opacity: 0.3 }, g);
    // رؤوس الأغصان
    for (const [tx, ty] of tips) {
      el('path', { d: `M ${tx - 10} ${ty} L ${tx} ${ty + 11} L ${tx + 10} ${ty} Z`, fill: i % 2 ? '#2fa253' : '#256f3f', opacity: 0.55 }, g);
    }
  }

  // إبر الصنوبر
  const ng = el('g', { opacity: 0.85 }, treeLayer);
  for (let i = 0; i < 380; i++) {
    const t = Math.pow(rand(), 0.8);
    const hw = halfW(t);
    const u = (rand() * 2 - 1) * 0.95;
    const x = CX + u * hw;
    const y = yAt(t) + (rand() - 0.5) * 40;
    const side = u >= 0 ? 1 : -1;
    const len = 7 + rand() * 11;
    const dx = side * len * 0.5 + (rand() - 0.5) * 8;
    const dy = len * 0.9;
    const light = rand() > 0.45;
    el('line', {
      x1: x, y1: y, x2: x + dx, y2: y + dy,
      stroke: light ? '#4cc078' : '#052a12',
      'stroke-width': light ? 1.4 : 1.2,
      'stroke-linecap': 'round',
      opacity: light ? 0.35 + rand() * 0.35 : 0.3 + rand() * 0.3,
    }, ng);
  }

  // غبار ثلج
  const sg = el('g', {}, treeLayer);
  for (let i = 0; i < 46; i++) {
    const t = 0.08 + rand() * 0.84;
    const hw = halfW(t);
    const u = (rand() * 2 - 1) * 0.85;
    const x = CX + u * hw;
    const y = yAt(t) + (rand() - 0.5) * 30;
    el('ellipse', { cx: x, cy: y, rx: 4 + rand() * 5, ry: 2 + rand() * 2, fill: '#ffffff', opacity: 0.14 + rand() * 0.18 }, sg);
  }
}

/* ---------- الشرائط ---------- */
function buildRibbons() {
  const g = el('g', {}, treeLayer);
  const levels = [0.30, 0.47, 0.63, 0.78, 0.92];
  levels.forEach((t, idx) => {
    const y = yAt(t) - 10;
    const hw = halfW(t) * 0.97;
    const d = `M ${CX - hw} ${y} Q ${CX - hw * 0.5} ${y - 46} ${CX} ${y - 10} T ${CX + hw} ${y - 26}`;
    el('path', { d, fill: 'none', stroke: '#f6b53b', 'stroke-width': 21, 'stroke-linecap': 'round' }, g);
    el('path', { d, fill: 'none', stroke: 'url(#ribbonRed)', 'stroke-width': 15, 'stroke-linecap': 'round' }, g);

    // بريق متحرك على الشريط
    const dash = `M ${CX - hw} ${y} Q ${CX - hw * 0.5} ${y - 46} ${CX} ${y - 10} T ${CX + hw} ${y - 26}`;
    const dashLine = el('path', { d: dash, fill: 'none', stroke: '#ffe9b0', 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-dasharray': '1 18', opacity: 0.9 }, g);
    dashLine.style.animation = `dashFlow 7s linear infinite`;
    dashLine.style.animationDelay = `${-idx * 1.1}s`;

    // نقطة ضوء تجري على الشريط
    const glowDot = el('circle', { r: 10, fill: '#ffd24a', opacity: 0.4 }, g);
    const am = document.createElementNS(SVG_NS, 'animateMotion');
    am.setAttribute('dur', `${6 + idx * 0.6}s`);
    am.setAttribute('repeatCount', 'indefinite');
    am.setAttribute('path', dash);
    am.setAttribute('begin', `${-idx * 1.2}s`);
    glowDot.appendChild(am);

    const core = el('circle', { r: 4, fill: '#fff9d6' }, g);
    const am2 = document.createElementNS(SVG_NS, 'animateMotion');
    am2.setAttribute('dur', `${6 + idx * 0.6}s`);
    am2.setAttribute('repeatCount', 'indefinite');
    am2.setAttribute('path', dash);
    am2.setAttribute('begin', `${-idx * 1.2}s`);
    core.appendChild(am2);
  });
}

/* ---------- كرات وفيونكات ---------- */
function drawBauble(parent, x, y, r, type) {
  const g = el('g', { transform: `translate(${x} ${y})` }, parent);
  el('circle', { r: r * 1.4, fill: type === 'gold' ? '#ffd24a' : '#ff3b3b', opacity: 0.12 }, g);
  el('circle', { r, fill: `url(#${type === 'gold' ? 'goldBall' : 'redBall'})` }, g);
  el('ellipse', {
    cx: -r * 0.32, cy: -r * 0.36, rx: r * 0.28, ry: r * 0.18,
    fill: '#fff', opacity: 0.55, transform: `rotate(-28 ${-r * 0.32} ${-r * 0.36})`,
  }, g);
  el('circle', { cx: r * 0.3, cy: r * 0.35, r: r * 0.12, fill: '#fff', opacity: 0.15 }, g);
  el('rect', { x: -r * 0.2, y: -r - r * 0.22, width: r * 0.4, height: r * 0.26, rx: 2, fill: type === 'gold' ? '#b87a10' : '#ffd24a' }, g);
  el('rect', { x: -r * 0.1, y: -r - r * 0.38, width: r * 0.2, height: r * 0.2, rx: 2, fill: '#8a5a00' }, g);
}

function drawBow(parent, x, y, s, rot = 0) {
  const g = el('g', { transform: `translate(${x} ${y}) rotate(${rot})` }, parent);
  const d = `M0 0 C ${-s} ${-s * 0.85} ${-s * 1.55} ${s * 0.35} ${-s * 0.35} ${s * 0.5} C ${-s * 0.15} ${s * 0.55} 0 ${s * 0.25} 0 ${s * 0.08} C 0 ${s * 0.25} ${s * 0.15} ${s * 0.55} ${s * 0.35} ${s * 0.5} C ${s * 1.55} ${s * 0.35} ${s} ${-s * 0.85} 0 0 Z`;
  el('path', { d, fill: 'url(#ribbonRed)', stroke: '#ff9a9a', 'stroke-width': 1.6 }, g);
  el('path', { d: `M ${-s * 0.28} ${s * 0.32} L ${-s * 0.62} ${s * 1.15} L ${-s * 0.12} ${s * 0.72} Z`, fill: '#b30d15' }, g);
  el('path', { d: `M ${s * 0.28} ${s * 0.32} L ${s * 0.62} ${s * 1.15} L ${s * 0.12} ${s * 0.72} Z`, fill: '#b30d15' }, g);
  el('circle', { r: s * 0.24, fill: '#8c0a10', stroke: '#ffb0b0', 'stroke-width': 1.4 }, g);
  el('circle', { r: s * 0.09, cx: -s * 0.05, cy: -s * 0.05, fill: '#fff', opacity: 0.35 }, g);
}

function drawCane(parent, x, y, s, rot) {
  const g = el('g', { transform: `translate(${x} ${y}) rotate(${rot}) scale(${s})` }, parent);
  const d = 'M 6 26 L 6 -16 C 6 -34 -12 -34 -12 -16';
  el('path', { d, fill: 'none', stroke: '#ffffff', 'stroke-width': 10, 'stroke-linecap': 'round' }, g);
  el('path', { d, fill: 'none', stroke: '#e01b24', 'stroke-width': 10, 'stroke-dasharray': '6 10' }, g);
}

function drawFlake(parent, x, y, s) {
  const g = el('g', {
    transform: `translate(${x} ${y}) scale(${s})`,
    stroke: '#ffffff', 'stroke-width': 2.2, 'stroke-linecap': 'round', fill: 'none', opacity: 0.9,
  }, parent);
  for (let a = 0; a < 6; a++) {
    const ang = a * Math.PI / 3;
    const dx = Math.cos(ang) * 14, dy = Math.sin(ang) * 14;
    el('line', { x1: 0, y1: 0, x2: dx, y2: dy }, g);
    const bx = Math.cos(ang) * 8, by = Math.sin(ang) * 8;
    el('line', { x1: bx, y1: by, x2: bx + Math.cos(ang + 0.9) * 5, y2: by + Math.sin(ang + 0.9) * 5 }, g);
    el('line', { x1: bx, y1: by, x2: bx + Math.cos(ang - 0.9) * 5, y2: by + Math.sin(ang - 0.9) * 5 }, g);
  }
}

function drawPinecone(parent, x, y, s) {
  const g = el('g', { transform: `translate(${x} ${y}) scale(${s})` }, parent);
  el('ellipse', { rx: 9, ry: 13, fill: '#6b3d1e' }, g);
  el('path', { d: 'M-7 -6 Q0 0 7 -6 M-8 0 Q0 7 8 0 M-6 6 Q0 12 6 6', fill: 'none', stroke: '#4a2810', 'stroke-width': 2 }, g);
  el('ellipse', { cx: -3, cy: -5, rx: 3, ry: 5, fill: '#8a5528', opacity: 0.7 }, g);
}

function buildOrnaments() {
  const g = el('g', {}, treeLayer);
  for (let i = 0; i < 55; i++) {
    const t = 0.10 + rand() * 0.84;
    const hw = halfW(t);
    const u = (rand() * 2 - 1) * 0.80;
    const x = CX + u * hw;
    const y = yAt(t) + (rand() - 0.5) * 36;
    const r = 10 + rand() * 13 * (0.55 + t * 0.65);
    drawBauble(g, x, y, r, rand() > 0.5 ? 'gold' : 'red');
  }
  for (let i = 0; i < 14; i++) {
    const t = 0.12 + rand() * 0.78;
    const hw = halfW(t);
    const u = (rand() * 2 - 1) * 0.62;
    const x = CX + u * hw;
    const y = yAt(t) + (rand() - 0.5) * 40;
    drawBow(g, x, y, 16 + rand() * 12 * (0.6 + t * 0.5), (rand() - 0.5) * 24);
  }
  for (let i = 0; i < 8; i++) {
    const t = 0.2 + rand() * 0.68;
    const hw = halfW(t);
    const u = (rand() * 2 - 1) * 0.7;
    const x = CX + u * hw;
    const y = yAt(t) + (rand() - 0.5) * 30;
    drawCane(g, x, y, 0.75 + rand() * 0.5, -35 + rand() * 70);
  }
  for (let i = 0; i < 16; i++) {
    const t = 0.14 + rand() * 0.78;
    const hw = halfW(t);
    const u = (rand() * 2 - 1) * 0.78;
    const x = CX + u * hw;
    const y = yAt(t) + (rand() - 0.5) * 30;
    drawFlake(g, x, y, 0.6 + rand() * 0.7);
  }
  for (let i = 0; i < 12; i++) {
    const t = 0.18 + rand() * 0.72;
    const hw = halfW(t);
    const u = (rand() * 2 - 1) * 0.72;
    const x = CX + u * hw;
    const y = yAt(t) + (rand() - 0.5) * 26;
    drawPinecone(g, x, y, 0.75 + rand() * 0.5);
  }
}

/* ---------- أضواء متلألئة ---------- */
function buildLights() {
  const g = el('g', {}, treeLayer);
  for (let i = 0; i < 140; i++) {
    const t = Math.pow(rand(), 0.85) * 0.98 + 0.02;
    const hw = halfW(t);
    const u = (rand() * 2 - 1) * 0.93;
    const x = CX + u * hw;
    const y = yAt(t) + (rand() - 0.5) * 45;
    const r = 2.4 + rand() * 3.4;
    const delay = -(rand() * 4).toFixed(2);
    const dur = (1.8 + rand() * 2.8).toFixed(2);
    const style = `--dur:${dur}s;--delay:${delay}s`;
    el('circle', { cx: x, cy: y, r: r * 4, fill: 'url(#lightGlow)', class: 'twinkle', style }, g);
    el('circle', { cx: x, cy: y, r: r * 0.6, fill: '#ffffff', class: 'twinkle', style }, g);
  }
}

/* ---------- بناء المشهد ---------- */
function buildScene() {
  buildFoliage();
  buildRibbons();
  buildOrnaments();
  buildLights();
  // مهم: طبقة الزينة الديناميكية تُضاف أخيراً حتى تظهر فوق كل طبقات الشجرة
  dyn = el('g', { id: 'dynamic-decor' }, treeLayer);
}
buildScene();

/* ---------- أشكال الزينة ---------- */
function decoRose(g) {
  el('path', { d: 'M0 26 Q5 50 -2 66', fill: 'none', stroke: '#2ea653', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
  el('path', { d: 'M0 42 Q-18 38 -20 52 Q-4 56 0 44', fill: '#2ea653' }, g);
  el('path', { d: 'M2 48 Q20 44 22 58 Q6 62 2 48', fill: '#2ea653' }, g);
  el('circle', { cx: 0, cy: 14, r: 20, fill: 'url(#redBall)' }, g);
  el('path', { d: 'M-13 12 Q0 -4 13 12 Q6 28 -6 26 Q-16 22 -13 12 Z', fill: '#ff4d5e', opacity: 0.9 }, g);
  el('path', { d: 'M-6 14 Q0 6 6 14 Q3 22 -3 20 Z', fill: '#8c0a10' }, g);
  el('path', { d: 'M-9 7 Q-2 0 5 5', fill: 'none', stroke: '#ffb3b3', 'stroke-width': 1.5 }, g);
}
function decoTikTok(g) {
  el('circle', { r: 26, fill: '#25f4ee', opacity: 0.18 }, g);
  const d = 'M4 24 V-16 C8 -6 18 -4 24 -2 V9 C16 7 10 3 4 -3 V16 A9 9 0 1 1 -6 12 V21 A14 14 0 1 0 12 32 Z';
  el('path', { d, fill: '#25f4ee', transform: 'translate(-3 2)' }, g);
  el('path', { d, fill: '#fe2c55', transform: 'translate(3 -1)' }, g);
  el('path', { d, fill: '#ffffff' }, g);
}
function decoHeart(g) {
  el('path', { d: 'M0 22 C-26 6 -28 -16 -14 -24 C-6 -28 0 -18 0 -12 C0 -18 6 -28 14 -24 C28 -16 26 6 0 22 Z', fill: 'url(#heartGrad)', stroke: '#ffd24a', 'stroke-width': 2 }, g);
  el('ellipse', { cx: -8, cy: -10, rx: 5, ry: 3.5, fill: '#fff', opacity: 0.55, transform: 'rotate(-30 -8 -10)' }, g);
}
function decoStar(g) {
  el('circle', { r: 30, fill: 'url(#starGlow)' }, g);
  el('path', { d: 'M0 -26 L8 -8 L27 -8 L12 4 L17 24 L0 13 L-17 24 L-12 4 L-27 -8 L-8 -8 Z', fill: 'url(#starGrad)', stroke: '#fff3b0', 'stroke-width': 2 }, g);
  el('path', { d: 'M0 -17 L5 -5 L17 -5 L8 2 L11 15 L0 8 L-11 15 L-8 2 L-17 -5 L-5 -5 Z', fill: '#fff8d0', opacity: 0.7 }, g);
}
function decoTeddy(g) {
  el('circle', { cx: -11, cy: -18, r: 6, fill: 'url(#fur)' }, g);
  el('circle', { cx: 11, cy: -18, r: 6, fill: 'url(#fur)' }, g);
  el('circle', { cx: -11, cy: -18, r: 3, fill: '#e8b581' }, g);
  el('circle', { cx: 11, cy: -18, r: 3, fill: '#e8b581' }, g);
  el('circle', { cx: 0, cy: -10, r: 15, fill: 'url(#fur)' }, g);
  el('ellipse', { cx: 0, cy: -6, rx: 7, ry: 5.5, fill: '#f3d2a6' }, g);
  el('ellipse', { cx: 0, cy: -8, rx: 2.8, ry: 2, fill: '#3a1c0a' }, g);
  el('circle', { cx: -5.5, cy: -14, r: 1.8, fill: '#231107' }, g);
  el('circle', { cx: 5.5, cy: -14, r: 1.8, fill: '#231107' }, g);
  el('ellipse', { cx: 0, cy: 16, rx: 12, ry: 14, fill: 'url(#fur)' }, g);
  el('ellipse', { cx: 0, cy: 18, rx: 7, ry: 9, fill: 'url(#belly)' }, g);
  el('path', { d: 'M-13 -22 Q0 -42 14 -26 L13 -21 Q0 -30 -14 -20 Z', fill: 'url(#hatRed)' }, g);
  el('ellipse', { cx: 0, cy: -22, rx: 15, ry: 4.5, fill: '#fff' }, g);
  el('circle', { cx: 14, cy: -30, r: 5, fill: '#fff' }, g);
  el('circle', { cx: -10, cy: 20, r: 5, fill: 'url(#fur)' }, g);
  el('circle', { cx: 10, cy: 20, r: 5, fill: 'url(#fur)' }, g);
  el('path', { d: 'M0 26 C-8 20 -9 13 -4 10 C-1 8 0 11 0 13 C0 11 1 8 4 10 C9 13 8 20 0 26 Z', fill: '#ff2d55' }, g);
}
function decoCar(g) {
  el('ellipse', { cx: 0, cy: 18, rx: 24, ry: 5, fill: '#000', opacity: 0.3 }, g);
  el('path', { d: 'M-24 4 Q-26 -6 -16 -8 L-8 -18 Q0 -22 12 -16 L20 -6 Q26 -4 24 6 Z', fill: 'url(#giftRed)', stroke: '#ffb3b3', 'stroke-width': 1.5 }, g);
  el('path', { d: 'M-6 -15 Q0 -18 10 -13 L15 -6 L-9 -6 Z', fill: '#9fd9ff', opacity: 0.9 }, g);
  el('circle', { cx: -14, cy: 10, r: 6.5, fill: '#1a1a1a' }, g);
  el('circle', { cx: 14, cy: 10, r: 6.5, fill: '#1a1a1a' }, g);
  el('circle', { cx: -14, cy: 10, r: 3, fill: '#cfcfcf' }, g);
  el('circle', { cx: 14, cy: 10, r: 3, fill: '#cfcfcf' }, g);
  el('circle', { cx: 22, cy: -2, r: 2.2, fill: '#fff7a8' }, g);
}
function decoBalloon(g) {
  const gold = rand() > 0.4;
  el('path', { d: 'M0 18 Q5 34 -1 48', fill: 'none', stroke: '#ffe6a3', 'stroke-width': 2 }, g);
  el('path', { d: 'M-4 17 L0 23 L4 17 Z', fill: gold ? '#d99b16' : '#b30d15' }, g);
  el('ellipse', { cx: 0, cy: -2, rx: 15, ry: 20, fill: gold ? 'url(#goldBall)' : 'url(#redBall)' }, g);
  el('ellipse', { cx: -5, cy: -9, rx: 4.5, ry: 8, fill: '#fff', opacity: 0.5, transform: 'rotate(-25 -5 -9)' }, g);
}
function decoGift(g, gold) {
  el('rect', { x: -30, y: -10, width: 60, height: 48, rx: 6, fill: gold ? 'url(#giftGold)' : 'url(#giftRed)', stroke: '#ffe6a3', 'stroke-width': 1.5 }, g);
  el('rect', { x: -8, y: -10, width: 16, height: 48, fill: gold ? '#c40e16' : '#ffd24a' }, g);
  el('rect', { x: -30, y: 10, width: 60, height: 12, fill: gold ? '#c40e16' : '#ffd24a' }, g);
  el('path', { d: 'M0 -10 C-18 -28 -28 -10 -6 -4 C-2 -3 0 -7 0 -10 C0 -7 2 -3 6 -4 C28 -10 18 -28 0 -10 Z', fill: '#ffd24a', stroke: '#fff3b0', 'stroke-width': 1.2 }, g);
  el('circle', { cx: 0, cy: -8, r: 4, fill: '#b87a10' }, g);
  el('rect', { x: -24, y: -6, width: 10, height: 40, fill: '#fff', opacity: 0.1 }, g);
}

/* ---------- إطلاق الزينة ---------- */
function spawnDeco(type) {
  if (type === 'star' && topStar) {
    topStar.classList.remove('star-pulse');
    void topStar.getBoundingClientRect();
    topStar.classList.add('star-pulse');
  }

  if (type === 'heart_sign') {
    const spots = [[150, 1650], [260, 1670], [760, 1670], [870, 1660], [420, 1650], [580, 1655]];
    const p = spots[Math.floor(rand() * spots.length)];
    const wrap = el('g', { transform: `translate(${p[0]} ${p[1]}) scale(${(0.9 + rand() * 0.4).toFixed(2)})` });
    const inner = el('g', { class: 'deco' }, wrap);
    decoGift(inner, rand() > 0.5);
    dynGifts.appendChild(wrap);
    while (dynGifts.children.length > 40) dynGifts.firstChild.remove();
    return;
  }

  // موقع على الشجرة (فوق كل الطبقات لأن dyn آخر عنصر)
  const t = 0.14 + rand() * 0.60;
  const u = (rand() * 2 - 1) * 0.76;
  const x = CX + u * halfW(t) * 0.9;
  const y = yAt(t) + (rand() - 0.5) * 26;
  const sc = (0.85 + t * 0.55) * (0.85 + rand() * 0.3);

  const wrap = el('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(2)})` });
  const inner = el('g', { class: 'deco' }, wrap);

  switch (type) {
    case 'rose': decoRose(inner); break;
    case 'tiktok': decoTikTok(inner); break;
    case 'heart': decoHeart(inner); break;
    case 'star': decoStar(inner); break;
    case 'teddy': decoTeddy(inner); break;
    case 'car': decoCar(inner); break;
    case 'balloon': decoBalloon(inner); break;
    default: decoStar(inner);
  }

  dyn.appendChild(wrap);
  while (dyn.children.length > 220) dyn.firstChild.remove();
}

function spawnBurst(type, repeatCount) {
  const n = Math.min(Math.max(repeatCount || 1, 1), 15);
  for (let i = 0; i < n; i++) setTimeout(() => spawnDeco(type), i * 105);
}

/* ---------- Socket.IO ---------- */
const statusPill = document.getElementById('status-pill');
const statusText = document.getElementById('status-text');

socket.on('status', (data) => {
  const connected = !!data?.connected;
  statusPill.classList.toggle('connected', connected);
  if (connected) {
    statusText.textContent = `متصل بالبث @${data.username}` + (data.viewerCount ? ` • ${data.viewerCount} مشاهد` : '');
  } else {
    statusText.textContent = 'بانتظار اتصال البث...';
  }
});

socket.on('gift', (data) => {
  if (!data?.decoration) return;
  spawnBurst(data.decoration, data.repeatCount);
});

document.querySelectorAll('.gift-card').forEach((card) => {
  card.addEventListener('click', () => spawnBurst(card.dataset.deco, 2));
});
