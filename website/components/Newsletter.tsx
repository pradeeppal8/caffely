'use client';

import { useState } from 'react';
import { Coffee } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/lib/store';
import { useCelebrate } from '@/components/Celebration';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const celebrate = useCelebrate();
  return (
    <div className="newsletter">
      <div>
        <h3 style={{ display: 'flex', gap: 10, alignItems: 'center' }}><Coffee /> Join Our Coffee Community</h3>
        <p style={{ color: '#cfe1d7', margin: '8px 0 0' }}>Stay updated with offers and news.</p>
      </div>
      <form
        onSubmit={async e => {
          e.preventDefault();
          setBusy(true);
          try {
            const r = await api<{ code?: string }>('/subscribe', { body: { email } });
            setEmail('');
            celebrate({ kind: 'subscribe', code: r.code || 'BREWCLUB10' });
          } catch (err) {
            toast((err as Error).message, 'error');
          } finally {
            setBusy(false);
          }
        }}>
        <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your email" aria-label="Email" />
        <button className="btn sm" disabled={busy}>{busy ? '…' : 'Subscribe'}</button>
      </form>
    </div>
  );
}
