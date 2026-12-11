# Caffely realtime server (chat + calls)

Small Socket.IO server used by the app for customer ↔ driver **chat** and as the
**signaling** server for WebRTC voice / video calls. No accounts or API keys needed.

```bash
cd server
npm install
npm start            # http://0.0.0.0:3000  (open it in a browser: {"ok":true,...})
```

## Connecting phones

**USB (or emulator)** — map the port on every device, app keeps `http://localhost:3000`:

```bash
adb -s <device-serial> reverse tcp:3000 tcp:3000
```

**Wi-Fi** — set `SERVER_URL` in `src/config.ts` to `http://<PC LAN IP>:3000`
(phones and PC on the same network, Windows firewall must allow port 3000).

## Trying it with two Android phones

1. Phone A (customer): sign in → Orders → an **Active · Delivery** order → **Track Driver**.
2. Phone B (driver): sign in → Account → **Driver Mode** → switch on. The delivery appears.
3. Chat from either side; call / video call from the chat header, the tracking screen or the
   driver list. The other phone rings with Accept / Decline.

## Production notes

- Everything is in memory — use a database for chat history.
- Add authentication (who may join which room) and HTTPS / WSS.
- Calls between different networks (4G ↔ Wi-Fi) need a TURN server in `ICE_SERVERS`
  (`src/config.ts`); STUN alone only works on the same network.
