// script.js
// Listens for gift events pushed from server.js and plays the matching
// decoration animation on the tree. Runs purely in the browser (no
// TikTok connection here) so this file works as an OBS browser source.

const socket = io();

const statusBadge = document.getElementById('status-badge');
const statusText = document.getElementById('status-text');
const toastLayer = document.getElementById('toast-layer');
const decoLayer = document.getElementById('deco-layer');
const starEl = document.getElementById('star');
const lightsEl = document.getElementById('lights');
const teddyEl = document.getElementById('teddyBear');
const presents = document.querySelectorAll('.present');

// Named spawn points on the tree (percentage of tree width/height) so
// repeated ornaments of the same kind don't all land in one spot.
const SPAWN_POINTS = {
  ornamentRed: [
    { x: 28, y: 30 }, { x: 62, y: 25 }, { x: 35, y: 50 },
    { x: 68, y: 48 }, { x: 25, y: 68 }, { x: 72, y: 66 },
    { x: 50, y: 40 }, { x: 45, y: 72 },
  ],
  candyCane: [
    { x: 40, y: 38 }, { x: 60, y: 55 }, { x: 30, y: 60 }, { x: 55, y: 70 },
  ],
  car: [
    { x: 55, y: 32 }, { x: 35, y: 45 }, { x: 65, y: 58 },
  ],
  balloon: [
    { x: 22, y: 22 }, { x: 78, y: 28 }, { x: 50, y: 18 },
  ],
};
const spawnIndex = { ornamentRed: 0, candyCane: 0, car: 0, balloon: 0 };

function nextSpawn(key) {
  const points = SPAWN_POINTS[key];
  const point = points[spawnIndex[key] % points.length];
  spawnIndex[key] += 1;
  return point;
}

function spawnOrnament({ className, content, x, y }) {
  const el = document.createElement('div');
  el.className = `ornament ${className}`;
  el.style.left = `${x}%`;
  el.style.top = `${y}%`;
  if (content) el.textContent = content;
  decoLayer.appendChild(el);
}

function showToast(text) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = text;
  toastLayer.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function setStatus(connected, username) {
  statusBadge.classList.toggle('online', connected);
  statusText.textContent = connected
    ? `متصل: @${username}`
    : 'بانتظار اتصال البث...';
}

const DECORATIONS = {
  ornamentRed(count) {
    for (let i = 0; i < count; i++) {
      const { x, y } = nextSpawn('ornamentRed');
      spawnOrnament({ className: 'ball red', x, y });
    }
  },
  lights() {
    lightsEl.classList.remove('hidden');
    lightsEl.classList.add('show');
  },
  candyCane(count) {
    for (let i = 0; i < count; i++) {
      const { x, y } = nextSpawn('candyCane');
      spawnOrnament({ className: 'emoji', content: '🍬', x, y });
    }
  },
  giftBox() {
    const hidden = Array.from(presents).find((p) => !p.classList.contains('show'));
    (hidden || presents[presents.length - 1]).classList.add('show');
  },
  star() {
    starEl.classList.remove('hidden');
    starEl.classList.add('show');
  },
  teddyBear() {
    teddyEl.classList.remove('hidden');
    teddyEl.classList.add('show');
  },
  car(count) {
    for (let i = 0; i < count; i++) {
      const { x, y } = nextSpawn('car');
      spawnOrnament({ className: 'emoji', content: '🚗', x, y });
    }
  },
  balloon(count) {
    for (let i = 0; i < count; i++) {
      const { x, y } = nextSpawn('balloon');
      spawnOrnament({ className: 'ball gold', x, y });
    }
  },
};

socket.on('status', ({ connected, username }) => {
  setStatus(connected, username);
});

socket.on('gift', ({ decoration, label, sender, repeatCount }) => {
  const handler = DECORATIONS[decoration];
  if (!handler) {
    console.warn(`No animation handler for decoration "${decoration}"`);
    return;
  }
  handler(repeatCount || 1);
  showToast(`🎁 ${sender} أرسل ${label} ×${repeatCount || 1}`);
});
