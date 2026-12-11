import { useEffect, useState } from 'react';
import { prayers, Prayer } from '../data/mock';
import { timeToday } from '../utils/dates';

/** Returns the next obligatory prayer and ms until it begins; re-renders every 30s. */
export default function useNextPrayer() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const salah = prayers.filter(p => p.name !== 'Sunrise');
  let next: Prayer | undefined = salah.find(p => timeToday(p.begins, now) > now);
  let target: Date;

  if (next) {
    target = timeToday(next.begins, now);
  } else {
    next = salah[0];
    target = timeToday(next.begins, now);
    target.setDate(target.getDate() + 1);
  }

  return { now, next, msUntil: target.getTime() - now.getTime() };
}
