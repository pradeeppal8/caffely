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
 * Public address other phones can open (QR codes / shared links point here).
 * Must not be localhost. Replace with your real domain (https) when the server is hosted.
 */
export const PUBLIC_WEB_URL = RELEASE_SERVER_URL;

/** Custom URL scheme registered in AndroidManifest.xml (caffely://referral/<CODE>). */
export const APP_SCHEME = 'caffely';

/**
 * STUN lets two phones find each other; on the same Wi-Fi / USB setup this is enough.
 * Calls across different networks (4G <-> Wi-Fi) need a TURN server added here.
 */
export const ICE_SERVERS = [{ urls: 'stun:stun.l.google.com:19302' }];
