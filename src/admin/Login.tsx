/**
 * The way into /admin: sign in, reset a forgotten password (Supabase only) and set a new one.
 * Talks to the auth adapter (./auth.ts) only, so it works the same whichever provider is behind it.
 */

import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { auth } from './auth';
import { Overlays, toast } from './ui';

export function Centered({ children }: { children: ReactNode }) {
  return (
    <div className="ad-center">
      <div className="ad-card">
        <p className="ad-brand">
          Sphelum<span>CMS</span>
        </p>
        {children}
      </div>
      <Overlays />
    </div>
  );
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Login() {
  const [mode, setMode] = useState<'in' | 'reset' | 'sent'>('in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [failure, setFailure] = useState('');
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const local = auth?.kind === 'local';

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!email.trim()) next.email = 'Enter your email address.';
    else if (!EMAIL.test(email.trim())) next.email = 'That doesn’t look like an email address.';
    if (mode === 'in' && !password) next.password = 'Enter your password.';
    setErrors(next);
    setFailure('');
    if (next.email) return emailRef.current?.focus();
    if (next.password) return passwordRef.current?.focus();

    setBusy(true);
    try {
      if (mode === 'in') await auth!.signIn(email.trim(), password);
      else {
        await auth!.resetPassword!(email.trim());
        setMode('sent');
      }
    } catch (err) {
      setFailure(err instanceof Error ? err.message : String(err));
      if (mode === 'in') {
        setPassword('');
        passwordRef.current?.focus();
      }
    }
    setBusy(false);
  };

  const switchTo = (m: 'in' | 'reset') => {
    setMode(m);
    setErrors({});
    setFailure('');
  };

  return (
    <div className="ad-login">
      <aside className="ad-login__brand" aria-hidden="true">
        <img className="ad-login__logo" src="/brand/sphelum.png" width="400" height="464" alt="" />
        <p className="ad-login__word">Admin</p>
        <p className="ad-login__meta">Sphelum · Content management</p>
      </aside>

      <main className="ad-login__main">
        <div className="ad-login__panel">
          <img className="ad-login__logo ad-login__logo--small" src="/brand/sphelum.png" width="400" height="464" alt="Sphelum" />
          <p className="ad-eyebrow">{mode === 'in' ? 'Sign in' : 'Password reset'}</p>
          <h1 className="ad-login__title">{mode === 'in' ? 'Welcome back.' : mode === 'reset' ? 'Forgot your password?' : 'Check your inbox.'}</h1>

          {mode === 'sent' ? (
            <>
              <p className="ad-login__lead">If {email} has an account, a link to set a new password is on its way. It opens this page.</p>
              <button type="button" className="ad-login__link" onClick={() => switchTo('in')}>
                ← Back to sign in
              </button>
            </>
          ) : (
            <form className="ad-login__form" onSubmit={submit} noValidate>
              {mode === 'reset' && <p className="ad-login__lead">Enter your email and we’ll send a link to set a new one.</p>}

              {failure && (
                <p className="ad-login__failure" role="alert">
                  {failure}
                </p>
              )}

              <div className="ad-login__field" data-invalid={errors.email ? true : undefined}>
                <label htmlFor="ad-login-email">Email</label>
                <input
                  ref={emailRef}
                  id="ad-login-email"
                  type="email"
                  inputMode="email"
                  autoComplete="username"
                  autoFocus
                  value={email}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'ad-login-email-error' : undefined}
                  onChange={(e) => (setEmail(e.target.value), errors.email && setErrors({ ...errors, email: undefined }))}
                />
                {errors.email && (
                  <p id="ad-login-email-error" className="ad-login__error">
                    {errors.email}
                  </p>
                )}
              </div>

              {mode === 'in' && (
                <div className="ad-login__field" data-invalid={errors.password ? true : undefined}>
                  <label htmlFor="ad-login-password">Password</label>
                  <div className="ad-login__password">
                    <input
                      ref={passwordRef}
                      id="ad-login-password"
                      type={show ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      aria-invalid={!!errors.password}
                      aria-describedby={errors.password ? 'ad-login-password-error' : undefined}
                      onChange={(e) => (setPassword(e.target.value), errors.password && setErrors({ ...errors, password: undefined }))}
                    />
                    <button type="button" className="ad-login__show" aria-pressed={show} aria-controls="ad-login-password" onClick={() => setShow(!show)}>
                      {show ? 'Hide' : 'Show'}
                      <span className="visually-hidden"> password</span>
                    </button>
                  </div>
                  {errors.password && (
                    <p id="ad-login-password-error" className="ad-login__error">
                      {errors.password}
                    </p>
                  )}
                </div>
              )}

              <button type="submit" className="ad-login__submit" disabled={busy}>
                {busy ? (mode === 'in' ? 'Signing in…' : 'Sending…') : mode === 'in' ? 'Sign in' : 'Send the reset link'}
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                  <path d="M2 6h7V3h2v2h1v1h1v2h-1v1h-1v2H9V8H2z" fill="currentColor" />
                </svg>
              </button>

              {auth?.resetPassword && (
                <button type="button" className="ad-login__link" onClick={() => switchTo(mode === 'in' ? 'reset' : 'in')}>
                  {mode === 'in' ? 'Forgot your password?' : '← Back to sign in'}
                </button>
              )}
            </form>
          )}

          {local && (
            <p className="ad-login__dev">
              <strong>Temporary development sign-in.</strong> Works only on the local dev server, and must be replaced with Supabase before the site goes live.
            </p>
          )}
        </div>
      </main>
      <Overlays />
    </div>
  );
}

export function NewPassword({ onDone }: { onDone: () => void }) {
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <Centered>
      <h1 className="ad-title">Set a new password</h1>
      <form
        className="ad-fields"
        onSubmit={async (e) => {
          e.preventDefault();
          if (pw.length < 10) return toast('Use at least 10 characters.', 'error');
          setBusy(true);
          try {
            await auth!.updatePassword!(pw);
            toast('Password set');
            onDone();
          } catch (err) {
            toast(err instanceof Error ? err.message : String(err), 'error');
          }
          setBusy(false);
        }}
      >
        <label className="ad-field">
          <span className="ad-field__label">New password</span>
          <input className="ad-input" type="password" autoComplete="new-password" minLength={10} required value={pw} onChange={(e) => setPw(e.target.value)} />
        </label>
        <button type="submit" className="ad-btn ad-btn--primary ad-btn--block" disabled={busy}>
          Save password
        </button>
      </form>
    </Centered>
  );
}
