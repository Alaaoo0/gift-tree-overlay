// server.js
// Connects to a TikTok LIVE broadcast, listens for gift events, and
// broadcasts decoration triggers to the overlay page (public/index.html)
// over Socket.IO so it can be used as an OBS/streaming-software browser source.

require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { WebcastPushConnection } = require('tiktok-live-connector');

const PORT = process.env.PORT || 3000;
const TIKTOK_USERNAME = process.env.TIKTOK_USERNAME;

if (!TIKTOK_USERNAME) {
  console.error('[config] Missing TIKTOK_USERNAME. Copy .env.example to .env and set it.');
  process.exit(1);
}

const giftMapPath = path.join(__dirname, 'config', 'giftMap.json');

function loadGiftMap() {
  try {
    const raw = fs.readFileSync(giftMapPath, 'utf8');
    const parsed = JSON.parse(raw);
    delete parsed._instructions;
    return parsed;
  } catch (err) {
    console.error('[config] Failed to read config/giftMap.json:', err.message);
    return {};
  }
}

let giftMap = loadGiftMap();

// Hot-reload the mapping file without restarting the server, so the
// streamer can add/edit gift mappings mid-stream.
fs.watchFile(giftMapPath, { interval: 2000 }, () => {
  giftMap = loadGiftMap();
  console.log('[config] giftMap.json reloaded');
});

const app = express();
app.use(express.static(path.join(__dirname, 'public')));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

let viewerCount = 0;
let liveConnected = false;

io.on('connection', (socket) => {
  console.log(`[overlay] client connected (${socket.id})`);
  socket.emit('status', { connected: liveConnected, username: TIKTOK_USERNAME, viewerCount });

  socket.on('disconnect', () => {
    console.log(`[overlay] client disconnected (${socket.id})`);
  });
});

function broadcastStatus() {
  io.emit('status', { connected: liveConnected, username: TIKTOK_USERNAME, viewerCount });
}

function startTikTokConnection() {
  const connection = new WebcastPushConnection(TIKTOK_USERNAME, {
    enableExtendedGiftInfo: true,
  });

  connection.connect()
    .then((state) => {
      liveConnected = true;
      console.log(`[tiktok] Connected to roomId ${state.roomId} (@${TIKTOK_USERNAME})`);
      broadcastStatus();
    })
    .catch((err) => {
      console.error('[tiktok] Connection failed:', err.message);
      console.log('[tiktok] Retrying in 15s...');
      setTimeout(startTikTokConnection, 15000);
    });

  connection.on('roomUser', (data) => {
    if (typeof data.viewerCount === 'number') {
      viewerCount = data.viewerCount;
      broadcastStatus();
    }
  });

  // repeatEnd fires once per finished gift "streak" (handles combo gifts
  // like someone sending Rose x10 as one burst instead of 10 separate events)
  connection.on('gift', (data) => {
    if (data.giftType === 1 && !data.repeatEnd) {
      // streakable gift still being combo'd — wait for repeatEnd
      return;
    }

    const giftName = data.giftName;
    const sender = data.nickname || data.uniqueId || 'مشاهد';
    const repeatCount = data.repeatCount || 1;

    console.log(`[gift] ${sender} sent "${giftName}" x${repeatCount}`);

    const mapping = giftMap[giftName];
    if (!mapping) {
      console.log(`[gift] no mapping configured for "${giftName}" — add it to config/giftMap.json`);
      return;
    }

    io.emit('gift', {
      decoration: mapping.decoration,
      label: mapping.label || giftName,
      sender,
      repeatCount,
    });
  });

  connection.on('disconnected', () => {
    liveConnected = false;
    console.log('[tiktok] Disconnected from live room. Reconnecting in 10s...');
    broadcastStatus();
    setTimeout(startTikTokConnection, 10000);
  });

  connection.on('streamEnd', () => {
    liveConnected = false;
    console.log('[tiktok] Stream ended.');
    broadcastStatus();
  });
}

server.listen(PORT, () => {
  console.log(`[server] Overlay running at http://localhost:${PORT}`);
  console.log(`[server] Add this URL as a Browser Source in OBS/Streamlabs.`);
  startTikTokConnection();
});
