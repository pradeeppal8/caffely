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
const http = require('http');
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

const server = http.createServer((req, res) => {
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
