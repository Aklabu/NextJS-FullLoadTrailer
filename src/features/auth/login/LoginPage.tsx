'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { loginStep1, verifyOtp, type LoginTokenData } from '@/features/auth/api/authApi';
import { setTokens } from '@/lib/api/tokens';
import { ApiError } from '@/lib/api/client';
import { SESSION_REPLACED_CODE, takeSignedOutReason } from '@/lib/api/session';

// Step 1: credentials form — Step 2: OTP entry after credentials verified
type LoginStep = 'credentials' | 'otp';
type StepState = 'idle' | 'loading' | 'error';

interface FormFields {
  email: string;
  password: string;
}

// Spinner SVG used in both submit buttons
function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

// Arrow SVG used in submit buttons
function Arrow() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();

  // Which step of the 2-step flow we are on
  const [loginStep, setLoginStep] = useState<LoginStep>('credentials');

  // Shared fields
  const [fields, setFields] = useState<FormFields>({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);

  // Step 1 state
  const [step1State, setStep1State] = useState<StepState>('idle');
  const [step1Error, setStep1Error] = useState('');
  const [isNotVerified, setIsNotVerified] = useState(false);
  const [isPending, setIsPending] = useState(false);

  // Step 2 state
  const [otpCode, setOtpCode] = useState('');
  const [step2State, setStep2State] = useState<StepState>('idle');
  const [step2Error, setStep2Error] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  // Set when this browser was signed out because the account logged in on another browser
  const [signedOutElsewhere, setSignedOutElsewhere] = useState(false);

  useEffect(() => {
    // sessionStorage only exists in the browser, so this is read after mount
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (takeSignedOutReason() === SESSION_REPLACED_CODE) setSignedOutElsewhere(true);
  }, []);

  function handleFieldChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFields((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    // Clear error state on any input change
    if (step1State === 'error') { setStep1State('idle'); setStep1Error(''); }
    setIsNotVerified(false);
    setIsPending(false);
  }

  // Step 1 — submit credentials, receive OTP on email
  async function handleCredentialsSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fields.email.trim() || !fields.password) return;

    setStep1State('loading');
    setStep1Error('');
    setIsNotVerified(false);
    setIsPending(false);

    try {
      await loginStep1(fields.email.trim(), fields.password);
      // Success — credentials accepted, OTP sent to email
      setLoginStep('otp');
      startResendCooldown();
    } catch (err) {
      if (err instanceof ApiError) {
        const code = err.errors?.code as string | undefined;
        // Email not verified yet — direct to verify-email
        if (code === 'email_not_verified') { setIsNotVerified(true); setStep1State('idle'); return; }
        // Marketplace account pending admin approval
        if (code === 'account_not_verified') { setIsPending(true); setStep1State('idle'); return; }
        // Rate limited — the password may well be correct
        if (err.status === 429) { setStep1Error(err.message); setStep1State('error'); return; }
        // Surface the detail message from the API, fall back to generic
        setStep1Error(err.errors?.detail as string || 'Invalid email or password.');
      } else {
        setStep1Error('Unable to connect. Check your internet and try again.');
      }
      setStep1State('error');
    }
  }

  // Step 2 — verify OTP, receive tokens
  async function handleOtpSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (otpCode.trim().length !== 6) return;

    setStep2State('loading');
    setStep2Error('');

    try {
      const res = await verifyOtp({ email: fields.email.trim(), otp_code: otpCode.trim(), purpose: 'login_2fa' });
      const tokenData = res.data as LoginTokenData;
      // Store JWT tokens in cookies so Navbar server component can read them
      setTokens(tokenData.access, tokenData.refresh);
      router.push('/dashboard');
    } catch (err) {
      if (err instanceof ApiError) {
        const otpErr = err.errors?.otp_code;
        setStep2Error(
          Array.isArray(otpErr) ? otpErr[0] :
          typeof otpErr === 'string' ? otpErr :
          err.message
        );
      } else {
        setStep2Error('Unable to connect. Please try again.');
      }
      setStep2State('error');
    }
  }

  // Resend OTP — re-trigger step 1 call silently
  async function handleResend() {
    if (resendCooldown > 0) return;
    try {
      await loginStep1(fields.email.trim(), fields.password);
      startResendCooldown();
      setStep2Error('');
    } catch (err) {
      setStep2Error(
        err instanceof ApiError && err.status === 429 ? err.message : 'Could not resend code. Please try again.'
      );
    }
  }

  // 60-second countdown before resend is allowed
  function startResendCooldown() {
    setResendCooldown(60);
    const interval = setInterval(() => {
      setResendCooldown((n) => {
        if (n <= 1) { clearInterval(interval); return 0; }
        return n - 1;
      });
    }, 1000);
  }

  // Left brand panel — shared between both steps
  const BrandPanel = (
    <div
      className="hidden lg:flex lg:w-[calc((100%_-_min(100%,1100px))/2_+_min(100%,1100px)*0.42)] shrink-0 flex-col justify-between py-10 pr-12 pl-[max(1.5rem,calc((100%_-_1100px)/2_+_1.5rem))]"
      style={{ background: 'radial-gradient(ellipse 70% 60% at 80% 50%, rgba(180,80,10,0.5) 0%, transparent 70%), #2b1508' }}
    >
      <div className="my-auto">
        <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[1.5px] text-white/75">
          <span className="h-1.5 w-1.5 rounded-full bg-[#fc3f07]" />HOUSEHOLD MOVING PLATFORM
        </span>
        <h2 className="mt-5 text-[clamp(28px,3vw,38px)] font-normal leading-[1.2] text-white" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
          Full Trailer Loads.<br />Real Carriers.<br /><span className="italic text-[#fc3f07]">Zero Friction.</span>
        </h2>
        <p className="mt-5 max-w-[320px] text-sm leading-relaxed text-white/60">
          From community bulletin board to binding rate handshakes — everything on one verified platform.
        </p>
      </div>
      <p className="text-[11px] text-white/30">Verified carriers · Binding rate confirmations · In-platform messaging</p>
    </div>
  );

  // Right panel wrapper
  const rightPanelBg = 'radial-gradient(circle at 20% 10%, #fbe3c4, transparent 50%), radial-gradient(circle at 85% 15%, #f6d9d3, transparent 50%), #fdf6ee';

  // ── Step 1: credentials form ─────────────────────────────────────────────
  if (loginStep === 'credentials') {
    return (
      <div className="flex min-h-screen">
        {BrandPanel}
        <div className="flex flex-1 flex-col lg:pl-12 lg:pr-[max(1.5rem,calc((100%_-_1100px)/2_+_1.5rem))]" style={{ background: rightPanelBg }}>
          {/* Mobile top bar */}
          <div className="flex items-center justify-end px-6 py-5 lg:hidden">
            <span className="text-sm text-neutral-500">No account?{' '}
              <Link href="/auth/signup" className="font-semibold text-[#fc3f07] underline underline-offset-2 hover:text-[#d93506]">Sign up</Link>
            </span>
          </div>

          <div className="flex flex-1 items-center justify-center px-6 py-12">
            <div className="w-full max-w-[420px]">
              <div className="mb-8">
                <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#e8c99a] bg-white/80 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[1.5px] text-[#d93506]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#fc3f07]" />WELCOME BACK
                </span>
                <h1 className="mt-4 text-[clamp(26px,4vw,34px)] font-normal leading-tight text-neutral-900" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>Log in to your account</h1>
                <p className="mt-2 text-sm text-neutral-500">Don&apos;t have one?{' '}
                  <Link href="/auth/signup" className="font-semibold text-[#fc3f07] underline underline-offset-2 hover:text-[#d93506]">Create an account</Link>
                </p>
              </div>

              {/* Signed out by a login on another browser */}
              {signedOutElsewhere && step1State !== 'error' && (
                <div className="mb-6 flex items-center gap-4 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4" role="status">
                  {/* Laptop with a person on screen — another browser holds the session */}
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 shrink-0 text-red-600" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                    <rect x="7" y="9" width="34" height="23" rx="2.5" stroke="currentColor" strokeWidth="3" />
                    <circle cx="24" cy="18" r="4" fill="currentColor" />
                    <path d="M16.5 30c0-4.1 3.4-6.5 7.5-6.5s7.5 2.4 7.5 6.5" fill="currentColor" />
                    <path d="M3 36h42l-2.5 3.5a2 2 0 01-1.6.8H7.1a2 2 0 01-1.6-.8L3 36z" fill="currentColor" />
                  </svg>
                  <div className="self-stretch w-px shrink-0 bg-red-600/70" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-[15px] font-bold leading-snug text-red-600">Your account was signed in on another browser.</p>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-700">So you were signed out here. Logging in again will sign out the other session.</p>
                  </div>
                </div>
              )}

              {/* Email not verified banner */}
              {isNotVerified && (
                <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5">
                  <svg xmlns="http://www.w3.org/2000/svg" className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                  <div className="text-sm">
                    <p className="font-semibold text-amber-800">Email not verified</p>
                    <p className="mt-0.5 text-amber-700">Please verify your email before logging in.{' '}
                      <Link href={`/auth/verify-email?email=${encodeURIComponent(fields.email)}`} className="font-semibold underline underline-offset-2 hover:text-amber-900">Verify email →</Link>
                    </p>
                  </div>
                </div>
              )}

              {/* Account pending admin approval banner */}
              {isPending && (
                <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5">
                  <svg xmlns="http://www.w3.org/2000/svg" className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                  <div className="text-sm">
                    <p className="font-semibold text-amber-800">Account pending verification</p>
                    <p className="mt-0.5 text-amber-700">Your account is under admin review.{' '}
                      <Link href="/auth/verify-status" className="font-semibold underline underline-offset-2 hover:text-amber-900">Check your status →</Link>
                    </p>
                  </div>
                </div>
              )}

              {/* Error banner */}
              {step1State === 'error' && (
                <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5">
                  <svg xmlns="http://www.w3.org/2000/svg" className="mt-0.5 h-4 w-4 shrink-0 text-red-500" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
                  <p className="text-sm text-red-700">{step1Error}</p>
                </div>
              )}

              <form onSubmit={handleCredentialsSubmit} noValidate className="space-y-5">
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-neutral-700">Email address</label>
                  <input id="email" name="email" type="email" autoComplete="email" required
                    value={fields.email} onChange={handleFieldChange} disabled={step1State === 'loading'}
                    placeholder="you@company.com"
                    className="w-full rounded-xl border border-[#e0d5c8] bg-white px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition-colors focus:border-[#fc3f07] focus:ring-2 focus:ring-[#fc3f07]/20 disabled:opacity-60" />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="password" className="text-sm font-medium text-neutral-700">Password</label>
                    <Link href="/auth/forgot-password" className="text-xs font-medium text-[#fc3f07] underline underline-offset-2 hover:text-[#d93506]">Forgot password?</Link>
                  </div>
                  <div className="relative">
                    <input id="password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required
                      value={fields.password} onChange={handleFieldChange} disabled={step1State === 'loading'}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-[#e0d5c8] bg-white px-4 py-3 pr-11 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition-colors focus:border-[#fc3f07] focus:ring-2 focus:ring-[#fc3f07]/20 disabled:opacity-60" />
                    <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600" aria-label={showPassword ? 'Hide password' : 'Show password'} tabIndex={-1}>
                      {showPassword ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                      )}
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={step1State === 'loading' || !fields.email.trim() || !fields.password}
                  className="flex w-full items-center justify-center gap-2.5 rounded-xl py-3.5 text-sm font-semibold text-white transition-all disabled:cursor-not-allowed disabled:opacity-60 hover:enabled:bg-[#d93506] hover:enabled:scale-[1.01]"
                  style={{ background: '#fc3f07' }}>
                  {step1State === 'loading' ? <><Spinner />Signing in…</> : <>Log In<Arrow /></>}
                </button>
              </form>

              <div className="my-8 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#e8e0d6]" />
                <span className="text-[11px] font-medium uppercase tracking-[1px] text-neutral-400">New to FullTrailerLoad?</span>
                <div className="h-px flex-1 bg-[#e8e0d6]" />
              </div>
              <Link href="/auth/signup" className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#e0d5c8] bg-white py-3.5 text-sm font-semibold text-neutral-700 transition-all hover:border-[#fc3f07] hover:text-[#fc3f07]">
                Create a free account<Arrow />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Step 2: OTP entry ─────────────────────────────────────────────────────
  return (
    <div className="flex min-h-screen">
      {BrandPanel}
      <div className="flex flex-1 flex-col lg:pl-12 lg:pr-[max(1.5rem,calc((100%_-_1100px)/2_+_1.5rem))]" style={{ background: rightPanelBg }}>
        <div className="flex flex-1 items-center justify-center px-6 py-12">
          <div className="w-full max-w-[420px]">
            <div className="mb-8">
              <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#e8c99a] bg-white/80 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[1.5px] text-[#d93506]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#fc3f07]" />2-STEP VERIFICATION
              </span>
              <h1 className="mt-4 text-[clamp(24px,4vw,32px)] font-normal leading-tight text-neutral-900" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>Check your email</h1>
              <p className="mt-2 text-sm text-neutral-500">
                We sent a 6-digit code to <span className="font-semibold text-neutral-700">{fields.email}</span>. Enter it below to complete sign-in.
              </p>
            </div>

            {step2State === 'error' && (
              <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5">
                <svg xmlns="http://www.w3.org/2000/svg" className="mt-0.5 h-4 w-4 shrink-0 text-red-500" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
                <p className="text-sm text-red-700">{step2Error}</p>
              </div>
            )}

            <form onSubmit={handleOtpSubmit} noValidate className="space-y-5">
              <div>
                <label htmlFor="otp" className="mb-1.5 block text-sm font-medium text-neutral-700">Verification code</label>
                <input id="otp" type="text" inputMode="numeric" autoComplete="one-time-code"
                  value={otpCode} onChange={(e) => { setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6)); if (step2State === 'error') { setStep2State('idle'); setStep2Error(''); } }}
                  placeholder="000000" maxLength={6} disabled={step2State === 'loading'}
                  className="w-full rounded-xl border border-[#e0d5c8] bg-white px-4 py-3 text-center font-mono text-xl tracking-[0.5em] text-neutral-900 placeholder:text-neutral-300 outline-none transition-colors focus:border-[#fc3f07] focus:ring-2 focus:ring-[#fc3f07]/20 disabled:opacity-60" />
              </div>

              <button type="submit" disabled={step2State === 'loading' || otpCode.length !== 6}
                className="flex w-full items-center justify-center gap-2.5 rounded-xl py-3.5 text-sm font-semibold text-white transition-all disabled:cursor-not-allowed disabled:opacity-60 hover:enabled:bg-[#d93506]"
                style={{ background: '#fc3f07' }}>
                {step2State === 'loading' ? <><Spinner />Verifying…</> : <>Verify & Sign In<Arrow /></>}
              </button>
            </form>

            <div className="mt-5 flex items-center justify-between text-sm">
              <button type="button" onClick={() => { setLoginStep('credentials'); setOtpCode(''); setStep2State('idle'); setStep2Error(''); }}
                className="text-neutral-400 underline underline-offset-2 hover:text-neutral-600">
                ← Use a different email
              </button>
              <button type="button" onClick={handleResend} disabled={resendCooldown > 0}
                className="font-semibold text-[#fc3f07] underline underline-offset-2 hover:text-[#d93506] disabled:cursor-not-allowed disabled:opacity-50">
                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend code'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
