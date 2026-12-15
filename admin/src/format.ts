export const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

/** "Dec 31, 10:24 AM" */
export const shortDate = (d: string | Date) => {
  const date = typeof d === 'string' ? new Date(d) : d;
  return `${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
};

/** "15 Dec 2026" */
export const longDate = (d: string | Date) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/** 1234 → "1.2k" */
export const compact = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n));
