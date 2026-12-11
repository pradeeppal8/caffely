const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const HIJRI_MONTHS = [
  'Muharram', 'Safar', "Rabi' al-Awwal", "Rabi' al-Thani", 'Jumada al-Ula', 'Jumada al-Akhirah',
  'Rajab', "Sha'ban", 'Ramadan', 'Shawwal', "Dhu al-Qa'dah", 'Dhu al-Hijjah',
];

export function formatGregorian(d: Date) {
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

/** Tabular (Kuwaiti algorithm) Hijri conversion — accurate to ±1 day. */
export function toHijri(date: Date) {
  const day = date.getDate();
  let m = date.getMonth() + 1;
  let y = date.getFullYear();
  if (m < 3) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  const jd =
    Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524;

  const iyear = 10631 / 30;
  const epochAstro = 1948084;
  const shift1 = 8.01 / 60;
  let z = jd - epochAstro;
  const cyc = Math.floor(z / 10631);
  z -= 10631 * cyc;
  const j = Math.floor((z - shift1) / iyear);
  const iy = 30 * cyc + j;
  z -= Math.floor(j * iyear + shift1);
  let im = Math.floor((z + 28.5001) / 29.5);
  if (im === 13) {
    im = 12;
  }
  const id = z - Math.floor(29.5001 * im - 29);
  return { day: id, month: im - 1, year: iy };
}

export function formatHijri(d: Date) {
  const h = toHijri(d);
  return `${h.day} ${HIJRI_MONTHS[h.month]} ${h.year}H`;
}

/** "HH:MM" (24h) -> Date today */
export function timeToday(hhmm: string, base = new Date()) {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date(base);
  d.setHours(h, m, 0, 0);
  return d;
}

export function format12h(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hr = h % 12 === 0 ? 12 : h % 12;
  return { time: `${hr}:${m.toString().padStart(2, '0')}`, suffix };
}

export function formatCountdown(ms: number) {
  const totalMin = Math.max(0, Math.ceil(ms / 60000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) {
    return `${m} min`;
  }
  return `${h} hr ${m} min`;
}
