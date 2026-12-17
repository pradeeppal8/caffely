/**
 * Realtime server for chat + calls (see /server).
 *
 * - USB-connected phones / emulator: run `adb -s <device> reverse tcp:3000 tcp:3000`
 *   and keep http://localhost:3000.
 * - Phones on Wi-Fi: use your PC's LAN IP, e.g. http://192.168.1.20:3000
 *   (both phones and the PC on the same network).
 */
const DEV_SERVER_URL = 'http://localhost:3000';
/** Used by the release APK (no USB). This PC's Wi-Fi IP — update it if the IP changes. */
const RELEASE_SERVER_URL = 'http://192.168.1.9:3000';

export const SERVER_URL = __DEV__ ? DEV_SERVER_URL : RELEASE_SERVER_URL;

/**
 * Public website (the referral QR code and shared links open it): the live Caffely website.
 */
export const PUBLIC_WEB_URL = 'https://caffely.vercel.app';

/**
 * Caffely REST API (see /backend). The app reads its theme colour from here and sends its
 * orders here, so they follow / show up in the admin panel.
 *
 * - Live (default): https://caffely-api.vercel.app — the admin at https://caffely.vercel.app/admin.
 *   Works on any network (Wi-Fi or mobile data).
 * - Local: set USE_LOCAL_API = true to use the backend on this PC in debug builds
 *   (USB / emulator: `adb reverse tcp:5000 tcp:5000`) — then the local admin (localhost:5180) applies.
 */
const LIVE_API_URL = 'https://caffely-api.vercel.app/api';
const LOCAL_API_URL = 'http://localhost:5000/api';
const USE_LOCAL_API = false;
export const API_URL = __DEV__ && USE_LOCAL_API ? LOCAL_API_URL : LIVE_API_URL;

/** Must match APP_API_KEY in backend/.env. (Ships in the app — not a secret, just a gate.) */
export const APP_API_KEY = 'girqt9foav5n8zmj620bpwcslek14yxd';

/** Custom URL scheme registered in AndroidManifest.xml (caffely://referral/<CODE>). */
export const APP_SCHEME = 'caffely';

/**
 * STUN lets two phones find each other; on the same Wi-Fi / USB setup this is enough.
 * Calls across different networks (4G <-> Wi-Fi) need a TURN server added here.
 */
export const ICE_SERVERS = [{ urls: 'stun:stun.l.google.com:19302' }];
