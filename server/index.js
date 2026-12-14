/**
 * Caffely realtime server — chat + WebRTC call signaling between the customer
 * app and the driver app (both are this same React Native app; the driver uses
 * Account -> Driver Mode).
 *
 *   cd server && npm install && npm start      (listens on :3000)
 *
 * Phones on USB:  adb -s <device> reverse tcp:3000 tcp:3000   (app uses http://localhost:3000)
 * Phones on Wi-Fi: set SERVER_URL in src/config.ts to http://<this PC's LAN IP>:3000
 *
 * Everything is in memory (restart = empty). For production use a database,
 * authentication, HTTPS and a TURN server for calls across different networks.
 */
const fs = require('fs');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const PORT = Number(process.env.PORT) || 3000;
const MAX_HISTORY = 200;

/** room id -> { id, title, customerName, messages: [], updatedAt } */
const rooms = new Map();

function getRoom(id, meta = {}) {
  let room = rooms.get(id);
  if (!room) {
    room = { id, title: meta.title || id, customerName: meta.customerName || 'Customer', messages: [], updatedAt: Date.now() };
    rooms.set(id, room);
  }
  if (meta.title) room.title = meta.title;
  if (meta.customerName) room.customerName = meta.customerName;
  return room;
}

const roomSummary = r => ({
  id: r.id,
  title: r.title,
  customerName: r.customerName,
  updatedAt: r.updatedAt,
  last: r.messages[r.messages.length - 1] || null,
});

const APP_PACKAGE = 'com.domespaceapp';
/** APK handed out at /caffely.apk (override with CAFFELY_APK=<path>). */
const APK_PATH =
  process.env.CAFFELY_APK ||
  path.join(__dirname, '..', 'android', 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk');

/** http://<host the phone used> — so links work for whatever IP / domain the QR pointed at. */
function originOf(req) {
  const host = String(req.headers.host || '');
  return /^[A-Za-z0-9.\-:[\]]+$/.test(host) ? `http://${host}` : `http://localhost:${PORT}`;
}

/**
 * Landing page for the referral QR (/r/<CODE>). A phone's camera opens it in the browser:
 *  - app installed     -> Chrome hands over to the app (caffely://referral/<CODE>) -> Sign Up with the code.
 *  - app not installed -> Chrome falls back to /r/<CODE>?install=1, which downloads the APK;
 *                         after installing, "Open in Caffely" opens the app with the code.
 */
function referralPage(code, origin, install) {
  const appUrl = `caffely://referral/${code}`;
  const fallback = encodeURIComponent(`${origin}/r/${code}?install=1`);
  const intentUrl = `intent://referral/${code}#Intent;scheme=caffely;package=${APP_PACKAGE};S.browser_fallback_url=${fallback};end`;
  const openUrl = `intent://referral/${code}#Intent;scheme=caffely;package=${APP_PACKAGE};end`;
  const hasApk = fs.existsSync(APK_PATH);
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Join me on Caffely</title>
<style>
  body{margin:0;font-family:system-ui,-apple-system,Roboto,sans-serif;background:#181A20;color:#fff;
       min-height:100vh;display:flex;align-items:center;justify-content:center;text-align:center}
  main{padding:32px 24px;max-width:360px}
  h1{font-size:26px;margin:0 0 10px} p{color:#B8BCC6;line-height:1.5;margin:0 0 22px}
  .code{font-size:28px;font-weight:800;letter-spacing:4px;background:#262A35;border-radius:14px;padding:16px;margin-bottom:24px}
  a.btn{display:block;background:#00B14F;color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:16px;margin-top:12px}
  a.btn.alt{background:#262A35}
  small{display:block;color:#8A8F9C;margin-top:18px;line-height:1.5}
  ol{color:#B8BCC6;text-align:left;line-height:1.6;padding-left:20px;margin:18px 0 0}
  #install{display:${install ? 'block' : 'none'}}
</style></head>
<body><main>
  <h1>Get a free coffee ☕</h1>
  <p>Your friend invited you to Caffely. Sign up with their referral code:</p>
  <div class="code">${code}</div>
  <div id="install">
    ${hasApk
      ? `<a class="btn" href="/caffely.apk" download="Caffely.apk">Download Caffely app (APK)</a>
    <ol>
      <li>Open the downloaded <b>Caffely.apk</b>.</li>
      <li>If asked, allow installing apps from this browser, then tap <b>Install</b>.</li>
      <li>Come back here and tap <b>Open in Caffely</b> — the code is filled in for you.</li>
    </ol>`
      : `<small>The Caffely app isn't available for download yet.</small>`}
  </div>
  <a class="btn ${install ? 'alt' : ''}" id="open" href="${openUrl}">Open in Caffely</a>
  <small>Android only. Your phone must be on the same network as the Caffely server.</small>
</main>
<script>
  var isAndroid = /Android/i.test(navigator.userAgent);
  var install = ${install ? 'true' : 'false'};
  if (!isAndroid) document.getElementById('open').href = ${JSON.stringify(appUrl)};
  if (install) {
    // Came back from the app-not-installed fallback: start the APK download once.
    ${hasApk ? "if (!sessionStorage.getItem('apk')) { sessionStorage.setItem('apk', '1'); setTimeout(function(){ location.href = '/caffely.apk'; }, 400); }" : ''}
  } else if (isAndroid) {
    // Open the app straight away; Chrome uses the fallback URL (install page) when it isn't installed.
    setTimeout(function(){ location.href = ${JSON.stringify(intentUrl)}; }, 150);
    // Browsers without intent:// support: still on this page after a moment -> show the install steps.
    setTimeout(function(){ if (!document.hidden) document.getElementById('install').style.display = 'block'; }, 2500);
  }
</script>
</body></html>`;
}

function sendApk(req, res) {
  fs.stat(APK_PATH, (err, st) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('APK not built yet. Run: cd android && gradlew assembleRelease');
      return;
    }
    res.writeHead(200, {
      'Content-Type': 'application/vnd.android.package-archive',
      'Content-Length': st.size,
      'Content-Disposition': 'attachment; filename="Caffely.apk"',
      'Cache-Control': 'no-store',
    });
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(APK_PATH).pipe(res);
    console.log(`[apk] download started by ${req.socket.remoteAddress}`);
  });
}

const server = http.createServer((req, res) => {
  const url = req.url || '';
  const ref = url.match(/^\/r\/([A-Za-z0-9]{4,16})\/?(\?[^#]*)?$/);
  if (ref) {
    const install = /[?&]install=1\b/.test(ref[2] || '');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(referralPage(ref[1].toUpperCase(), originOf(req), install));
    return;
  }
  if (/^\/(caffely\.apk|download)\/?(\?.*)?$/i.test(url)) {
    sendApk(req, res);
    return;
  }
  // Health check: open http://localhost:3000 in a browser.
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ ok: true, rooms: rooms.size }));
});

const io = new Server(server, {
  cors: { origin: '*' },
  maxHttpBufferSize: 6e6, // chat photos are sent as base64 data URIs
});

io.on('connection', socket => {
  const role = socket.handshake.auth?.role === 'driver' ? 'driver' : 'customer';
  console.log(`[+] ${socket.id} connected as ${role}`);

  // Drivers see every delivery conversation.
  if (role === 'driver') socket.join('drivers');

  socket.on('room:join', ({ roomId, title, customerName }, ack) => {
    if (!roomId) return;
    const room = getRoom(roomId, { title, customerName });
    socket.join(roomId);
    ack?.({ messages: room.messages });
    io.to('drivers').emit('rooms:update', roomSummary(room));
  });

  socket.on('room:leave', ({ roomId }) => socket.leave(roomId));

  socket.on('rooms:list', (_, ack) => {
    ack?.([...rooms.values()].sort((a, b) => b.updatedAt - a.updatedAt).map(roomSummary));
  });

  socket.on('chat:send', ({ roomId, message }, ack) => {
    if (!roomId || !message) return;
    const room = getRoom(roomId);
    const { pending, ...clean } = message; // never store client-only UI flags
    const msg = { ...clean, id: message.id || `${Date.now()}-${Math.random()}`, at: Date.now() };
    room.messages.push(msg);
    if (room.messages.length > MAX_HISTORY) room.messages.shift();
    room.updatedAt = Date.now();
    socket.to(roomId).emit('chat:message', { roomId, message: msg });
    io.to('drivers').emit('rooms:update', roomSummary(room));
    ack?.({ ok: true, message: msg });
  });

  socket.on('chat:read', ({ roomId, upTo }) => socket.to(roomId).emit('chat:read', { roomId, upTo }));
  socket.on('chat:typing', ({ roomId, typing }) => socket.to(roomId).emit('chat:typing', { roomId, typing, role }));

  // ---- calls: invite / accept / decline / end + WebRTC SDP & ICE relay ----
  socket.on('call:invite', p => socket.to(p.roomId).emit('call:invite', { ...p, from: role }));
  socket.on('call:accept', p => socket.to(p.roomId).emit('call:accept', p));
  socket.on('call:decline', p => socket.to(p.roomId).emit('call:decline', p));
  socket.on('call:end', p => socket.to(p.roomId).emit('call:end', p));
  socket.on('webrtc:offer', p => socket.to(p.roomId).emit('webrtc:offer', p));
  socket.on('webrtc:answer', p => socket.to(p.roomId).emit('webrtc:answer', p));
  socket.on('webrtc:ice', p => socket.to(p.roomId).emit('webrtc:ice', p));

  socket.on('disconnect', () => console.log(`[-] ${socket.id} (${role}) disconnected`));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Caffely realtime server on http://0.0.0.0:${PORT}`);
});
