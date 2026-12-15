'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { useAuth, useToast } from '@/lib/store';
import LogoMark from '@/components/LogoMark';

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { login, register, user, logout } = useAuth();
  const toast = useToast();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const next = params.get('next') || '/orders';
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  if (user) {
    return (
      <div className="auth-form">
        <div className="panel" style={{ textAlign: 'center', width: 'min(400px, 100%)' }}>
          <h3>Hi, {user.name}</h3>
          <p className="muted">{user.email}</p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            <Link href="/orders" className="btn">My Orders</Link>
            <button className="btn ghost" onClick={() => { logout(); toast('Logged out successfully'); }}>Logout</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-form">
      <form
        onSubmit={async e => {
          e.preventDefault();
          setBusy(true);
          setError('');
          try {
            if (mode === 'login') await login(form.email, form.password);
            else await register(form);
            toast(mode === 'login' ? 'Welcome back!' : 'Account created!');
            router.push(next);
          } catch (err) {
            setError((err as Error).message);
          } finally {
            setBusy(false);
          }
        }}>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: 'clamp(24px, 1.8vw + 17px, 30px)' }}>{mode === 'login' ? 'Login' : 'Create Account'}</h2>
          <p className="muted" style={{ margin: '6px 0 8px' }}>{mode === 'login' ? 'Welcome back!' : 'Order faster and track every cup.'}</p>
        </div>
        {mode === 'signup' ? (
          <>
            <label className="field">Full Name<input required value={form.name} onChange={set('name')} autoComplete="name" /></label>
            <label className="field">Phone<input type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" /></label>
          </>
        ) : null}
        <label className="field">Email Address<input type="email" required value={form.email} onChange={set('email')} autoComplete="email" /></label>
        <label className="field">Password<input type="password" required minLength={6} value={form.password} onChange={set('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></label>
        {error ? <div className="error-text">{error}</div> : null}
        <button className="btn block" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Login →' : 'Sign Up →'}</button>
        <p style={{ textAlign: 'center', margin: 0 }} className="muted">
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button type="button" className="link-btn" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}>
            {mode === 'login' ? 'Sign Up' : 'Login'}
          </button>
        </p>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="auth">
      <div className="auth-side">
        <img className="bg" src="/images/photos/login.jpg" alt="" />
        <LogoMark size={70} />
        <h1 style={{ fontSize: 'clamp(30px, 3vw + 20px, 44px)', marginTop: 10 }}>Caffely</h1>
        <p style={{ color: 'var(--on-bg-soft)', fontSize: 'var(--fs-md)' }}>Login to your account</p>
      </div>
      <Suspense fallback={null}>
        <LoginInner />
      </Suspense>
    </div>
  );
}
