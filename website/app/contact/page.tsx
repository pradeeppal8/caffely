'use client';

import { useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/lib/store';

export default function Contact() {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  return (
    <section className="section">
      <div className="container">
        <div className="section-title">
          <h1 style={{ fontSize: 'clamp(30px, 4vw, 44px)' }}>Contact Us</h1>
          <p>We&apos;d love to hear from you.</p>
        </div>
        <div className="split contact-split">
          <div className="panel contact-info">
            <div><span className="ico"><MapPin /></span><span><b>Our Location</b><br /><span className="muted">123 Coffee Street, New York, NY 10001</span></span></div>
            <div><span className="ico"><Phone /></span><span><b>Call Us</b><br /><a className="muted" href="tel:+919876543210">+91 98765 43210</a></span></div>
            <div><span className="ico"><Mail /></span><span><b>Email Us</b><br /><a className="muted" href="mailto:info@caffely.com">info@caffely.com</a></span></div>
          </div>
          <form
            className="panel"
            style={{ display: 'grid', gap: 14 }}
            onSubmit={async e => {
              e.preventDefault();
              setBusy(true);
              setError('');
              try {
                await api('/contact', { body: form });
                setForm({ name: '', email: '', message: '' });
                toast('Message sent! We will reply soon.');
              } catch (err) {
                setError((err as Error).message);
              } finally {
                setBusy(false);
              }
            }}>
            <label className="field">Your Name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
            <label className="field">Your Email<input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
            <label className="field">Your Message<textarea required value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} /></label>
            {error ? <div className="error-text">{error}</div> : null}
            <button className="btn" disabled={busy}><Send size={16} /> {busy ? 'Sending…' : 'Send Message'}</button>
          </form>
        </div>
        <iframe
          className="map"
          title="Caffely location map"
          loading="lazy"
          src="https://www.openstreetmap.org/export/embed.html?bbox=-74.0060%2C40.7450%2C-73.9790%2C40.7600&amp;layer=mapnik&amp;marker=40.7527%2C-73.9925"
        />
      </div>
    </section>
  );
}
