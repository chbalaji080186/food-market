'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LogoMark } from '@/components/Logo';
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
    <div className="container-site grid min-h-[70vh] grid-cols-2 items-center gap-12 py-14">
      <div className="rounded-3xl bg-brand-500 p-12 text-white">
        <LogoMark className="h-14 w-14" />
        <h1 className="mt-6 text-5xl font-semibold leading-tight">Groceries in minutes, not hours.</h1>
        <ul className="mt-6 space-y-2 text-white/85">
          <li>• Track orders and reorder in one click</li>
          <li>• Save addresses and your wishlist</li>
          <li>• Get member-only weekly offers</li>
        </ul>
      </div>
      <div className="card mx-auto w-full max-w-md p-8">
        <h2 className="text-3xl font-semibold">{step === 'id' ? 'Sign in or create account' : 'Enter verification code'}</h2>
        {step === 'id' ? (
          <form onSubmit={send} className="mt-6 space-y-4">
            <div className="flex rounded-lg bg-black/5 p-1 text-sm font-semibold">
              {(['phone', 'email'] as const).map((m) => (
                <button type="button" key={m} onClick={() => setMode(m)} className={`flex-1 rounded-md py-2 ${mode === m ? 'bg-white shadow' : 'text-ink/60'}`}>
                  {m === 'phone' ? 'Mobile OTP' : 'Email'}
                </button>
              ))}
            </div>
            <div><label className="label" htmlFor="lg-name">Your name</label><input id="lg-name" className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
            {mode === 'phone' ? (
              <div>
                <label className="label" htmlFor="lg-phone">Mobile number</label>
                <div className="flex"><span className="rounded-l-lg border border-r-0 border-black/15 bg-black/5 px-3 py-2.5 text-[15px]">+91</span><input id="lg-phone" className="input rounded-l-none" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} /></div>
              </div>
            ) : (
              <div><label className="label" htmlFor="lg-email">Email</label><input id="lg-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            )}
            {err && <p className="text-sm font-semibold text-red-600" role="alert">{err}</p>}
            <button className="btn-primary w-full py-3">Send code</button>
            <p className="text-center text-xs text-ink/50">By continuing you agree to our Terms and Privacy Policy.</p>
          </form>
        ) : (
          <form onSubmit={verify} className="mt-6 space-y-4">
            <p className="text-sm text-ink/65">We sent a 6-digit code to {mode === 'phone' ? `+91 ${phone}` : email}. <span className="font-semibold">Demo code: 123456</span></p>
            <label className="label" htmlFor="lg-otp">Verification code</label>
            <input id="lg-otp" inputMode="numeric" autoComplete="one-time-code" className="input text-center text-xl tracking-[.5em]" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} />
            {err && <p className="text-sm font-semibold text-red-600" role="alert">{err}</p>}
            <button className="btn-primary w-full py-3">Verify & continue</button>
            <button type="button" onClick={() => { setStep('id'); setOtp(''); setErr(''); }} className="w-full text-sm font-semibold text-brand-600">Change number</button>
          </form>
        )}
      </div>
    </div>
  );
}
