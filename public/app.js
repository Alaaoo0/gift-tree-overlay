// language: JavaScript, file: public/app.js
const socket = io();

const dynamicLayer = document.getElementById('dynamic-decor');
const statusPill = document.getElementById('status-pill');
const statusText = document.getElementById('status-text');
const topStar = document.getElementById('topStar');

const SVG_NS = 'http://www.w3.org/2000/svg';

// نقاط ارتكاز على فروع الشجرة (x, y) داخل viewBox 900x1400
const TREE_POINTS = [
  [450, 470], [410, 540], [495, 555], [365, 610], [540, 630],
  [325, 710], [585, 725], [305, 800], [610, 815], [285, 900],
  [635, 910], [275, 1000], [650, 1015], [295, 1095], [620, 1105],
  [385, 680], [520, 690], [350, 850], [560, 870], [420, 950],
];

// مواضع إضافة هدايا إضافية تحت الشجرة
const PRESENT_SPOTS = [
  [130, 1215], [240, 1265], [640, 1230], [730, 1265], [420, 1270], [500, 1275]
];
let extraPresentCount = 0;

function randPoint() {
  return TREE_POINTS[Math.floor(Math.random() * TREE_POINTS.length)];
}

function el(name, attrs = {}) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

function spawnDeco(type) {
  if (!type) return;

  if (type === 'star') {
    // وميض النجمة العلوية + نجمة ذهبية إضافية
    if (topStar) {
      topStar.classList.remove('pulse');
      void topStar.getBoundingClientRect();
      topStar.classList.add('pulse');
    }
  }

  if (type === 'heart_sign') {
    // هدية إضافية تحت الشجرة
    const [x, y] = PRESENT_SPOTS[extraPresentCount % PRESENT_SPOTS.length];
    extraPresentCount++;
    const g = el('g', { class: 'deco', transform: `translate(${x} ${y}) scale(${0.85 + Math.random() * 0.25})` });
    const isGold = Math.random() > 0.5;
    g.appendChild(el('rect', { x: 0, y: 16, width: 58, height: 48, rx: 5, fill: isGold ? '#ffd24a' : '#d71920' }));
    g.appendChild(el('rect', { x: 24, y: 16, width: 10, height: 48, fill: isGold ? '#c40e16' : '#ffd24a' }));
    g.appendChild(el('rect', { x: 0, y: 34, width: 58, height: 10, fill: isGold ? '#c40e16' : '#ffd24a' }));
    g.appendChild(el('path', { d: 'M29 16 C10 0 4 12 20 15 C24 16 29 16 29 16 C29 16 34 16 38 15 C54 12 48 0 29 16 Z', fill: '#ffd24a' }));
    dynamicLayer.appendChild(g);
    return;
  }

  const [px, py] = randPoint();
  const offsetX = (Math.random() - 0.5) * 42;
  const offsetY = (Math.random() - 0.5) * 34;
  const scale = 0.85 + Math.random() * 0.35;
  const g = el('g', {
    class: 'deco',
    transform: `translate(${px + offsetX} ${py + offsetY}) scale(${scale})`,
  });

  switch (type) {
    case 'rose': {
      // وردة حمراء
      g.appendChild(el('path', { d: 'M0 28 Q4 50 -2 68', fill: 'none', stroke: '#2ea653', 'stroke-width': 4, 'stroke-linecap': 'round' }));
      g.appendChild(el('path', { d: 'M0 44 Q-16 40 -18 52 Q-4 56 0 44', fill: '#2ea653' }));
      g.appendChild(el('path', { d: 'M2 48 Q18 44 20 56 Q6 60 2 48', fill: '#2ea653' }));
      g.appendChild(el('circle', { cx: 0, cy: 20, r: 17, fill: '#d71920', stroke: '#ff8a8a', 'stroke-width': 2 }));
      g.appendChild(el('path', { d: 'M-9 18 Q0 8 9 18 Q4 30 -4 28 Q-12 24 -9 18', fill: '#ff4d5e' }));
      g.appendChild(el('path', { d: 'M-4 20 Q0 14 4 20 Q2 26 -2 24 Z', fill: '#8c0a10' }));
      break;
    }
    case 'tiktok': {
      // شعار تيك توك متوهج
      const glow = el('circle', { cx: 0, cy: 0, r: 24, fill: '#25f4ee', opacity: 0.25 });
      g.appendChild(glow);
      const p1 = el('path', { d: 'M4 24 V-14 C8 -4 18 -2 22 0 V10 C14 8 8 4 4 -2 V18 A8 8 0 1 1 -4 12 V20 A14 14 0 1 0 10 30 Z', fill: '#25f4ee' });
      const p2 = el('path', { d: 'M4 24 V-14 C8 -4 18 -2 22 0 V10 C14 8 8 4 4 -2 V18 A8 8 0 1 1 -4 12 V20 A14 14 0 1 0 10 30 Z', fill: '#fe2c55', transform: 'translate(-3 2)', opacity: 0.8 });
      const p3 = el('path', { d: 'M4 24 V-14 C8 -4 18 -2 22 0 V10 C14 8 8 4 4 -2 V18 A8 8 0 1 1 -4 12 V20 A14 14 0 1 0 10 30 Z', fill: '#fff', transform: 'translate(-1 1)', opacity: 0.9 });
      g.appendChild(p1); g.appendChild(p2); g.appendChild(p3);
      break;
    }
    case 'heart': {
      // قلب وردي / قصب حلوى
      if (Math.random() > 0.45) {
        g.appendChild(el('path', { d: 'M0 18 C-22 4 -24 -14 -12 -20 C-6 -23 0 -16 0 -10 C0 -16 6 -23 12 -20 C24 -14 22 4 0 18 Z', fill: '#ff2d72', stroke: '#ffd0e0', 'stroke-width': 2 }));
      } else {
        g.appendChild(el('rect', { x: -6, y: -22, width: 12, height: 44, rx: 6, fill: '#fff', stroke: '#e01b24', 'stroke-width': 2 }));
        g.appendChild(el('path', { d: 'M-6 -12 H6 M-6 0 H6 M-6 12 H6', stroke: '#e01b24', 'stroke-width': 4 }));
        g.appendChild(el('path', { d: 'M0 -22 C0 -36 16 -36 16 -22', fill: 'none', stroke: '#e01b24', 'stroke-width': 6, 'stroke-linecap': 'round' }));
      }
      break;
    }
    case 'star': {
      g.appendChild(el('path', { d: 'M0 -18 L5 -6 L18 -6 L8 3 L12 17 L0 9 L-12 17 L-8 3 L-18 -6 L-5 -6 Z', fill: '#ffd84d', stroke: '#fff3b0', 'stroke-width': 1.5 }));
      break;
    }
    case 'teddy': {
      // دبدوب صغير
      g.appendChild(el('circle', { cx: -10, cy: -14, r: 5, fill: '#b8763c' }));
      g.appendChild(el('circle', { cx: 10, cy: -14, r: 5, fill: '#b8763c' }));
      g.appendChild(el('circle', { cx: 0, cy: -8, r: 13, fill: '#c58447' }));
      g.appendChild(el('circle', { cx: 0, cy: -4, r: 5, fill: '#f1c896' }));
      g.appendChild(el('circle', { cx: -4, cy: -10, r: 1.6, fill: '#2a1408' }));
      g.appendChild(el('circle', { cx: 4, cy: -10, r: 1.6, fill: '#2a1408' }));
      g.appendChild(el('ellipse', { cx: 0, cy: 12, rx: 10, ry: 11, fill: '#b8763c' }));
      g.appendChild(el('path', { d: 'M-10 -20 Q0 -34 12 -20 Z', fill: '#d71920' }));
      break;
    }
    case 'car': {
      // سيارة حمراء صغيرة
      g.appendChild(el('rect', { x: -20, y: -4, width: 40, height: 13, rx: 5, fill: '#e01b24' }));
      g.appendChild(el('path', { d: 'M-10 -4 L-5 -13 H8 L14 -4 Z', fill: '#ff4d5e' }));
      g.appendChild(el('rect', { x: -4, y: -11, width: 7, height: 6, rx: 1, fill: '#bfe6ff' }));
      g.appendChild(el('rect', { x: 5, y: -11, width: 5, height: 6, rx: 1, fill: '#bfe6ff' }));
      g.appendChild(el('circle', { cx: -11, cy: 10, r: 5, fill: '#222' }));
      g.appendChild(el('circle', { cx: 11, cy: 10, r: 5, fill: '#222' }));
      g.appendChild(el('circle', { cx: -11, cy: 10, r: 2, fill: '#ccc' }));
      g.appendChild(el('circle', { cx: 11, cy: 10, r: 2, fill: '#ccc' }));
      break;
    }
    case 'balloon': {
      // منطاد ذهبي/أحمر مع خيط
      const col = Math.random() > 0.4 ? '#ffd24a' : '#ff3b3b';
      g.appendChild(el('path', { d: 'M0 20 Q6 34 0 46', fill: 'none', stroke: '#ffe6a3', 'stroke-width': 2 }));
      g.appendChild(el('ellipse', { cx: 0, cy: 0, rx: 13, ry: 17, fill: col, stroke: '#fff3b0', 'stroke-width': 1.5 }));
      g.appendChild(el('ellipse', { cx: -4, cy: -5, rx: 3.5, ry: 6, fill: '#fff', opacity: 0.45 }));
      g.appendChild(el('path', { d: 'M-4 17 L0 22 L4 17 Z', fill: col }));
      break;
    }
  }

  dynamicLayer.appendChild(g);

  // حد أقصى 260 عنصر للحفاظ على الأداء
  while (dynamicLayer.children.length > 260) {
    dynamicLayer.firstChild.remove();
  }
}

function spawnBurst(type, repeatCount) {
  const count = Math.min(Math.max(repeatCount || 1, 1), 15);
  for (let i = 0; i < count; i++) {
    setTimeout(() => spawnDeco(type), i * 110);
  }
}

// Socket.IO من السيرفر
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

// النقر على البطاقات يعرض زينة تجريبية فورية
document.querySelectorAll('.gift-card').forEach((card) => {
  card.addEventListener('click', () => {
    spawnBurst(card.dataset.deco, 2);
  });
});
