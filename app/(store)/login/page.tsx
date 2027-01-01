'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useStore } from '@/lib/store';

export default function Login() {
  const s = useStore();
  const router = useRouter();
  const [mode, setMode] = useState<'phone' | 'email'>('phone');
  const [step, setStep] = useState<'id' | 'otp'>('id');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  const [err, setErr] = useState('');

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (mode === 'phone' && !/^\d{10}$/.test(phone)) return setErr('Enter a valid 10-digit mobile number.');
    if (mode === 'email' && !/^\S+@\S+\.\S+$/.test(email)) return setErr('Enter a valid email address.');
    if (!name.trim()) return setErr('Please tell us your name.');
    // Production: supabase.auth.signInWithOtp({ phone: '+91' + phone }) or ({ email })
    setStep('otp');
  };

  const verify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp !== '123456') return setErr('Incorrect code. In this demo the code is 123456.');
    s.login({ name: name.trim(), phone: mode === 'phone' ? phone : '', email: mode === 'email' ? email : undefined });
    s.notify(`Welcome, ${name.split(' ')[0]}!`);
    router.push('/account/');
  };

  return (
    <div className="container-site grid gap-8 py-8 sm:py-14 lg:grid-cols-2 lg:items-center lg:gap-16">
      <div className="hidden rounded-2xl bg-navy-900 p-12 text-white lg:block">
        <h2 className="max-w-[14ch] text-5xl leading-[1.05]">Groceries in minutes, not hours</h2>
        <ul className="mt-6 list-disc space-y-2 pl-5 text-lg text-white/85 marker:text-accent-400">
          <li>Track orders and order again in one tap</li>
          <li>Save addresses and your wishlist</li>
          <li>Get member-only weekly offers</li>
        </ul>
      </div>
      <div className="mx-auto w-full max-w-md">
        <h1 className="text-[28px] leading-tight sm:text-3xl">{step === 'id' ? 'Sign in or create account' : 'Enter verification code'}</h1>
        {step === 'id' ? (
          <form onSubmit={send} className="mt-6 space-y-4">
            <div className="flex rounded-lg bg-mist p-1 font-semibold">
              {(['phone', 'email'] as const).map((m) => (
                <button type="button" key={m} aria-pressed={mode === m} onClick={() => setMode(m)} className={`min-h-11 flex-1 rounded-md ${mode === m ? 'bg-white shadow-card' : 'text-ink/75'}`}>
                  {m === 'phone' ? 'Mobile OTP' : 'Email'}
                </button>
              ))}
            </div>
            <div><label className="label" htmlFor="lg-name">Your name</label><input id="lg-name" name="name" autoComplete="name" className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
            {mode === 'phone' ? (
              <div>
                <label className="label" htmlFor="lg-phone">Mobile number</label>
                <div className="flex"><span className="flex items-center rounded-l-lg border border-r-0 border-ink/30 bg-mist px-3">+91</span><input id="lg-phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" className="input rounded-l-none" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} /></div>
              </div>
            ) : (
              <div><label className="label" htmlFor="lg-email">Email</label><input id="lg-email" name="email" type="email" autoComplete="email" spellCheck={false} className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            )}
            {err && <p className="font-semibold text-offer" role="alert">{err}</p>}
            <button className="btn-primary w-full py-3">Send code</button>
            <p className="text-center text-[15px] text-ink/75">By continuing you agree to our Terms and Privacy Policy.</p>
          </form>
        ) : (
          <form onSubmit={verify} className="mt-6 space-y-4">
            <p className="text-ink/80">We sent a 6-digit code to {mode === 'phone' ? `+91 ${phone}` : email}. <span className="font-semibold">Demo code: 123456</span></p>
            <label className="label" htmlFor="lg-otp">Verification code</label>
            <input id="lg-otp" inputMode="numeric" autoComplete="one-time-code" className="input text-center text-xl tracking-[.5em]" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} />
            {err && <p className="font-semibold text-offer" role="alert">{err}</p>}
            <button className="btn-primary w-full py-3">Verify & continue</button>
            <button type="button" onClick={() => { setStep('id'); setOtp(''); setErr(''); }} className="text-link min-h-11 w-full">Change number</button>
          </form>
        )}
      </div>
    </div>
  );
}
