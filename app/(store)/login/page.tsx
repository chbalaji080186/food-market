'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useStore } from '@/lib/store';

const WAIT = 30; // seconds before another code can be asked for (the server checks this too)
const TITLES = { email: 'Sign in or create account', code: 'Enter the code from your email', details: 'Tell us who you are' };

export default function Login() {
  const s = useStore();
  const router = useRouter();
  const [step, setStep] = useState<keyof typeof TITLES>('email');
  const [email, setEmail] = useState('');
  const [challenge, setChallenge] = useState('');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (!wait) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  // Someone who closed the page before giving their name continues from there.
  useEffect(() => {
    if (step === 'email' && s.user?.id && !s.user.name) setStep('details');
  }, [step, s.user]);

  const run = async (work: () => Promise<void>) => {
    if (busy) return;
    setErr('');
    setBusy(true);
    await work();
    setBusy(false);
  };
  const done = (who: string) => {
    s.notify(`Welcome, ${who.split(' ')[0]}!`);
    router.push('/account/');
  };

  const send = () => run(async () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setErr('Enter a valid email address.');
    const r = await s.sendCode(email.trim());
    if (!r.ok || !r.challenge) return setErr(r.error ?? 'We could not send the code. Please try again.');
    setChallenge(r.challenge);
    setCode('');
    setWait(WAIT);
    setStep('code');
  });

  const verify = () => run(async () => {
    if (code.length !== 6) return setErr('Enter the 6-digit code.');
    const r = await s.verifyCode(challenge, code);
    if (!r.ok || !r.user) return setErr(r.error ?? 'Could not sign in. Please try again.');
    if (!r.user.name) return setStep('details');
    done(r.user.name);
  });

  const finish = () => run(async () => {
    if (!name.trim()) return setErr('Please tell us your name.');
    if (!/^\d{10}$/.test(phone)) return setErr('Enter a valid 10-digit mobile number.');
    const r = await s.updateProfile({ name: name.trim(), phone });
    if (!r.ok) return setErr(r.error ?? 'Could not save. Please try again.');
    done(name.trim());
  });

  const submit = (go: () => void) => (e: React.FormEvent) => { e.preventDefault(); go(); };
  const error = err && <p className="font-semibold text-offer" role="alert">{err}</p>;

  return (
    <div className="container-site grid gap-8 py-8 sm:py-14 lg:grid-cols-2 lg:items-center lg:gap-16">
      <div className="hidden rounded-2xl bg-navy-900 p-12 text-white lg:block">
        <h2 className="max-w-[14ch] text-5xl leading-[1.05]">Groceries in minutes, not hours</h2>
        <ul className="mt-6 list-disc space-y-2 pl-5 text-lg text-white/85 marker:text-accent-400">
          <li>See your orders on any phone or computer</li>
          <li>Save addresses and your wishlist</li>
          <li>Order again in one tap</li>
        </ul>
      </div>
      <div className="mx-auto w-full max-w-md">
        <h1 className="text-[28px] leading-tight sm:text-3xl">{TITLES[step]}</h1>

        {step === 'email' && (
          <form onSubmit={submit(send)} noValidate className="mt-6 space-y-4">
            <div>
              <label className="label" htmlFor="lg-email">Email</label>
              <input id="lg-email" name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
              <p className="mt-2 text-[15px] text-ink/75">We email you a 6-digit code, so there is no password to remember.</p>
            </div>
            {error}
            <button disabled={busy} className="btn-primary w-full py-3">{busy ? 'Sending…' : 'Email me a code'}</button>
            <p className="text-center text-[15px] text-ink/75">By continuing you agree to our Terms and Privacy Policy.</p>
          </form>
        )}

        {step === 'code' && (
          <form onSubmit={submit(verify)} noValidate className="mt-6 space-y-4">
            <p className="text-ink/80">We sent a 6-digit code to <b className="break-all">{email.trim()}</b>. It works for 10 minutes. If you can’t see it, check your spam folder.</p>
            <div>
              <label className="label" htmlFor="lg-code">Code</label>
              <input id="lg-code" autoFocus inputMode="numeric" autoComplete="one-time-code" className="input text-center text-xl tracking-[.5em]" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} />
            </div>
            {error}
            <button disabled={busy} className="btn-primary w-full py-3">{busy ? 'Checking…' : 'Sign in'}</button>
            <div className="flex justify-between gap-4">
              <button type="button" onClick={() => { setStep('email'); setErr(''); }} className="text-link min-h-11">Change email</button>
              <button type="button" disabled={busy || wait > 0} onClick={send} className={`min-h-11 tabular-nums ${wait ? 'text-ink/70' : 'text-link'}`}>{wait ? `New code in ${wait}s` : 'Send a new code'}</button>
            </div>
          </form>
        )}

        {step === 'details' && (
          <form onSubmit={submit(finish)} noValidate className="mt-6 space-y-4">
            <p className="text-ink/80">You’re signed in. We need these to deliver your orders.</p>
            <div><label className="label" htmlFor="lg-name">Your name</label><input id="lg-name" name="name" autoFocus autoComplete="name" className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div>
              <label className="label" htmlFor="lg-phone">Mobile number</label>
              <div className="flex"><span className="flex items-center rounded-l-lg border border-r-0 border-ink/30 bg-mist px-3">+91</span><input id="lg-phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" className="input rounded-l-none" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} /></div>
            </div>
            {error}
            <button disabled={busy} className="btn-primary w-full py-3">{busy ? 'Saving…' : 'Continue'}</button>
          </form>
        )}
      </div>
    </div>
  );
}
