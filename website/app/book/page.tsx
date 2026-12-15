'use client';

import { useState } from 'react';
import { CalendarCheck } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth, useToast } from '@/lib/store';

const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const TIMES = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00'];

export default function Book() {
  const { user } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ?? '', date: today(), time: '18:00', people: '2', request: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<string | null>(null);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value });

  return (
    <section className="booking">
      <img className="hero-bg" src="/images/photos/book.jpg" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.45 }} />
      <div className="container">
        <div>
          <h1 style={{ fontSize: 'clamp(34px, 5vw, 54px)' }}>Book a Table</h1>
          <p style={{ color: 'var(--on-bg-soft)', fontSize: 'clamp(15px, 0.9vw + 12px, 18px)', maxWidth: 420, lineHeight: 1.6 }}>Reserve your favourite spot. We&apos;ll confirm your table by email.</p>
        </div>
        {done ? (
          <div className="panel" style={{ textAlign: 'center' }}>
            <CalendarCheck size={46} color="var(--brand)" />
            <h3 style={{ marginTop: 10 }}>Table requested!</h3>
            <p className="muted">Booking <b>{done}</b> for {form.people} on {form.date} at {form.time}. You&apos;ll get a confirmation soon.</p>
            <button className="btn ghost" onClick={() => setDone(null)}>Book another</button>
          </div>
        ) : (
          <form
            className="panel form-grid"
            onSubmit={async e => {
              e.preventDefault();
              setBusy(true);
              setError('');
              try {
                const r = await api<{ code: string }>('/bookings', { body: { ...form, people: Number(form.people) } });
                setDone(r.code);
                toast('Table booked successfully!');
              } catch (err) {
                setError((err as Error).message);
              } finally {
                setBusy(false);
              }
            }}>
            <label className="field full">Name<input required value={form.name} onChange={set('name')} /></label>
            <label className="field">Email<input type="email" required value={form.email} onChange={set('email')} /></label>
            <label className="field">Phone<input type="tel" value={form.phone} onChange={set('phone')} /></label>
            <label className="field">Date<input type="date" required min={today()} value={form.date} onChange={set('date')} /></label>
            <label className="field">Time<select value={form.time} onChange={set('time')}>{TIMES.map(t => <option key={t}>{t}</option>)}</select></label>
            <label className="field full">People<select value={form.people} onChange={set('people')}>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{i + 1} {i ? 'people' : 'person'}</option>)}</select></label>
            <label className="field full">Special Request<textarea value={form.request} onChange={set('request')} placeholder="Window seat, birthday, high chair…" /></label>
            {error ? <div className="error-text full">{error}</div> : null}
            <button className="btn full" disabled={busy}>{busy ? 'Booking…' : 'Book Table →'}</button>
          </form>
        )}
      </div>
    </section>
  );
}
