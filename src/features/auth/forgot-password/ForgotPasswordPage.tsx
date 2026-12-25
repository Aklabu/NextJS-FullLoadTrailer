'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { forgotPassword, verifyOtp, resetPassword } from '@/features/auth/api/authApi';
import { ApiError } from '@/lib/api/client';
import type { PasswordResetOtpData } from '@/features/auth/api/authApi';
import { passwordStrength } from '@/features/auth/register/useRegistrationForm';

const STRENGTH_COLORS = ['#e8e0d6', '#ef4444', '#f59e0b', '#84cc16', '#22c55e'];

function firstError(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value || undefined;
}

// Turn an OTP-verify failure into a message that tells the user what to do next
function otpErrorMessage(err: ApiError): string {
  if (err.status === 429) {
    return 'Too many attempts. Please wait a minute before trying again.';
  }
  const otpErr = firstError(err.errors?.otp_code);
  if (otpErr) {
    if (/invalid/i.test(otpErr)) return "That code isn't correct. Check the 6 digits in your email and try again.";
    if (/expired|already been used/i.test(otpErr)) return 'This code has expired or was already used. Tap "Resend" to get a new one.';
    if (/too many/i.test(otpErr)) return 'Too many incorrect attempts. Tap "Resend" to get a new code.';
    return otpErr;
  }
  // No account for this email — keep it generic so the form doesn't reveal which emails are registered
  if (err.errors?.email) {
    return "That code isn't valid for this email. Check the address you entered, or request a new code.";
  }
  if (err.status >= 500) return 'Something went wrong on our side. Please try again in a moment.';
  return err.message && err.message !== 'An error occurred'
    ? err.message
    : "We couldn't verify that code. Please try again or request a new one.";
}

// Step 1 — enter email
// Step 2 — enter 6-digit OTP
// Step 3 — set new password
type Step = 1 | 2 | 3;
type StepState = 'idle' | 'loading' | 'error' | 'success';

const STEPS = [
  { n: 1, label: 'Email' },
  { n: 2, label: 'Verify OTP' },
  { n: 3, label: 'New Password' },
];

// Eye icons
function EyeOpen() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );
}

function EyeOff() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  );
}

// OTP 6-box input
function OtpInput({ value, onChange, disabled }: { value: string; onChange: (v: string) => void; disabled: boolean }) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = value.split('').concat(Array(6).fill('')).slice(0, 6);

  function handleKey(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace') {
      if (digits[i]) {
        const next = digits.map((d, idx) => (idx === i ? '' : d)).join('');
        onChange(next);
      } else if (i > 0) {
        inputs.current[i - 1]?.focus();
        const next = digits.map((d, idx) => (idx === i - 1 ? '' : d)).join('');
        onChange(next);
      }
      return;
    }
    if (e.key === 'ArrowLeft' && i > 0) { inputs.current[i - 1]?.focus(); return; }
    if (e.key === 'ArrowRight' && i < 5) { inputs.current[i + 1]?.focus(); return; }
  }

  function handleInput(i: number, e: React.ChangeEvent<HTMLInputElement>) {
    const char = e.target.value.replace(/\D/g, '').slice(-1);
    const next = digits.map((d, idx) => (idx === i ? char : d)).join('');
    onChange(next);
    if (char && i < 5) inputs.current[i + 1]?.focus();
  }

  function handlePaste(e: React.ClipboardEvent) {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted) { onChange(pasted.padEnd(6, '').slice(0, 6)); inputs.current[Math.min(pasted.length, 5)]?.focus(); }
    e.preventDefault();
  }

  return (
    // One segmented field: same border, radius and full width as the other inputs, split into 6 cells
    <div
      className="flex w-full overflow-hidden rounded-lg border border-[#e0d5c8] bg-white transition-colors focus-within:border-[#fc3f07] focus-within:ring-2 focus-within:ring-[#fc3f07]/20"
      role="group"
      aria-label="One-time password"
    >
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => { inputs.current[i] = el; }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={d}
          disabled={disabled}
          placeholder="•"
          aria-label={`Digit ${i + 1}`}
          onChange={(e) => handleInput(i, e)}
          onKeyDown={(e) => handleKey(i, e)}
          onPaste={handlePaste}
          className={`h-14 min-w-0 flex-1 bg-transparent text-center font-mono text-xl font-semibold text-neutral-900 outline-none transition-colors placeholder:text-[#d8cbbb] focus:bg-[#fff4ec] focus:placeholder:text-transparent disabled:opacity-60 ${
            i === 0 ? '' : i === 3 ? 'border-l-2 border-[#e0d5c8]' : 'border-l border-[#efe6db]'
          }`}
          style={{ caretColor: 'transparent' }}
        />
      ))}
    </div>
  );
}

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [step, setStep] = useState<Step>(1);
  const [stepState, setStepState] = useState<StepState>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  // Step 1
  const [email, setEmail] = useState('');
  const [step1SuccessMsg, setStep1SuccessMsg] = useState('');

  // Step 2
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState(''); // returned by /otp/verify/ on password_reset
  const [resendCooldown, setResendCooldown] = useState(0);

  // Step 3
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Resend countdown
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((v) => v - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  function clearError() {
    if (stepState === 'error') { setStepState('idle'); setErrorMsg(''); }
  }

  // Step 1 — send OTP
  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStepState('loading');
    setErrorMsg('');
    try {
      const res = await forgotPassword(email.trim());
      // Always advances — endpoint never reveals whether the email exists
      setStep1SuccessMsg(res.message || 'If an account with that email exists, a reset code has been sent.');
      setStep(2);
      setStepState('idle');
      setResendCooldown(60);
    } catch (err) {
      // Fires on network errors, an invalid email or rate limiting
      setStepState('error');
      setErrorMsg(err instanceof ApiError ? err.message : 'Unable to connect. Check your internet and try again.');
    }
  }

// Step 2 — verify OTP via unified endpoint, get reset_token on success
  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (otp.replace(/\D/g, '').length < 6) return;
    setStepState('loading');
    setErrorMsg('');
    try {
      const res = await verifyOtp({ email: email.trim(), otp_code: otp, purpose: 'password_reset' });
      const data = res.data as PasswordResetOtpData;
      setResetToken(data.reset_token);
      setStep(3);
      setStepState('idle');
    } catch (err) {
      setStepState('error');
      setOtp('');
      if (err instanceof ApiError) {
        setErrorMsg(otpErrorMessage(err));
      } else {
        setErrorMsg('Unable to connect. Check your internet and try again.');
      }
    }
  }

  // Resend OTP
  async function handleResend() {
    if (resendCooldown > 0) return;
    setOtp('');
    setStepState('loading');
    setErrorMsg('');
    try {
      await forgotPassword(email.trim());
      setStepState('idle');
      setResendCooldown(60);
    } catch (err) {
      setStepState('error');
      setErrorMsg(err instanceof ApiError ? err.message : 'Failed to resend. Please try again.');
    }
  }

  // Step 3 — reset password using reset_token from step 2
  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!password || password !== confirmPassword) return;
    if (password.length < 8) { setStepState('error'); setErrorMsg('Password must be at least 8 characters.'); return; }
    setStepState('loading');
    setErrorMsg('');
    try {
      await resetPassword({ reset_token: resetToken, new_password: password, confirm_password: confirmPassword });
      setStepState('success');
    } catch (err) {
      setStepState('error');
      if (err instanceof ApiError) {
        const resetErr = err.errors?.reset_token;
        const newPwErr = err.errors?.new_password;
        const confirmErr = err.errors?.confirm_password;
        const msg =
          (Array.isArray(resetErr) ? resetErr[0] : resetErr as string) ||
          (Array.isArray(newPwErr) ? newPwErr[0] : newPwErr as string) ||
          (Array.isArray(confirmErr) ? confirmErr[0] : confirmErr as string) ||
          err.message;
        setErrorMsg(msg);
      } else {
        setErrorMsg('Unable to connect. Check your internet and try again.');
      }
    }
  }

  const isLoading = stepState === 'loading';
  const strength = passwordStrength(password);
  const mismatch = confirmPassword.length > 0 && password !== confirmPassword;

  // Success screen
  if (stepState === 'success') {
    return (
      <div
        className="flex min-h-screen items-center justify-center px-6"
        style={{ background: 'radial-gradient(circle at 20% 10%, #fbe3c4, transparent 50%), radial-gradient(circle at 85% 15%, #f6d9d3, transparent 50%), #fdf6ee' }}
      >
        <div className="w-full max-w-[420px] text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1
            className="mb-3 text-2xl font-normal text-neutral-900"
            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
          >
            Password updated
          </h1>
          <p className="mb-8 text-sm leading-relaxed text-neutral-500">
            Your password has been reset successfully. You can now log in with your new password.
          </p>
          <button
            type="button"
            onClick={() => router.push('/auth/login')}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#d93506]"
            style={{ background: '#fc3f07' }}
          >
            Go to Login
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{ background: 'radial-gradient(circle at 20% 10%, #fbe3c4, transparent 50%), radial-gradient(circle at 85% 15%, #f6d9d3, transparent 50%), #fdf6ee' }}
    >
      {/* Top bar */}
      <div className="form-container flex items-center justify-end py-5">
        <span className="text-sm text-neutral-500">
          Remember your password?{' '}
          <Link href="/auth/login" className="font-semibold text-[#fc3f07] underline underline-offset-2 hover:text-[#d93506]">
            Log in
          </Link>
        </span>
      </div>

      {/* Main */}
      <div className="flex flex-1 items-start justify-center pb-20 pt-6">
        <div className="form-container">

          {/* Header */}
          <div className="mb-8">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#e8c99a] bg-white/80 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[1.5px] text-[#d93506]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#fc3f07]" />
              PASSWORD RECOVERY
            </span>
            <h1
              className="mt-4 text-[clamp(24px,4vw,32px)] font-normal leading-tight text-neutral-900"
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            >
              {step === 1 && 'Reset your password'}
              {step === 2 && 'Enter your OTP code'}
              {step === 3 && 'Create a new password'}
            </h1>
            <p className="mt-2 text-sm text-neutral-500">
              {step === 1 && "We'll send a one-time code to your email."}
              {step === 2 && (
                <>
                  Code sent to <span className="font-medium text-neutral-700">{email}</span>.
                </>
              )}
              {step === 3 && 'Choose a strong password for your account.'}
            </p>
          </div>

          {/* Step progress */}
          <div className="mb-8 flex items-center gap-0">
            {STEPS.map((s, i) => {
              const done = step > s.n;
              const active = step === s.n;
              return (
                <div key={s.n} className={`flex items-center ${i < STEPS.length - 1 ? 'flex-1' : ''}`}>
                  <div className="flex flex-col items-center gap-1">
                    <div
                      className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors"
                      style={{
                        background: done ? '#fc3f07' : active ? '#2b1508' : '#e8e0d6',
                        color: done || active ? '#fff' : '#a09080',
                      }}
                    >
                      {done ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      ) : s.n}
                    </div>
                    <span className="text-[10px] font-medium text-neutral-400">{s.label}</span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div
                      className="mb-5 mx-1.5 h-0.5 flex-1 rounded-full transition-colors"
                      style={{ background: step > s.n ? '#fc3f07' : '#e8e0d6' }}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Step 1 success info — shown at top of step 2 */}
          {step === 2 && step1SuccessMsg && (
            <div className="mb-5 flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3.5">
              <svg xmlns="http://www.w3.org/2000/svg" className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <p className="text-sm text-sky-700">{step1SuccessMsg}</p>
            </div>
          )}

          {/* Error banner */}
          {stepState === 'error' && (
            <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5">
              <svg xmlns="http://www.w3.org/2000/svg" className="mt-0.5 h-4 w-4 shrink-0 text-red-500" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <p className="text-sm text-red-700">{errorMsg}</p>
            </div>
          )}

          {/* ── STEP 1 — Email ── */}
          {step === 1 && (
            <form onSubmit={handleSendOtp} noValidate className="space-y-4">
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-neutral-700">
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); clearError(); }}
                  disabled={isLoading}
                  placeholder="you@company.com"
                  className="w-full rounded-lg border border-[#e0d5c8] bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition-colors focus:border-[#fc3f07] focus:ring-2 focus:ring-[#fc3f07]/20 disabled:opacity-60"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading || !email.trim()}
                className="flex w-full items-center justify-center gap-2.5 rounded-lg py-2.5 text-sm font-semibold text-white transition-all disabled:cursor-not-allowed disabled:opacity-60 hover:enabled:bg-[#d93506]"
                style={{ background: '#fc3f07' }}
              >
                {isLoading ? (
                  <>
                    <svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Sending code…
                  </>
                ) : 'Send reset code'}
              </button>
              <p className="text-center text-[13px] text-neutral-400">
                Back to{' '}
                <Link href="/auth/login" className="text-[#fc3f07] underline underline-offset-2 hover:text-[#d93506]">
                  Log in
                </Link>
              </p>
            </form>
          )}

          {/* ── STEP 2 — OTP ── */}
          {step === 2 && (
            <form onSubmit={handleVerifyOtp} noValidate className="space-y-6">
              <div>
                <label className="mb-4 block text-sm font-medium text-neutral-700">
                  6-digit code
                </label>
                <OtpInput value={otp} onChange={(v) => { setOtp(v); clearError(); }} disabled={isLoading} />
              </div>

              <button
                type="submit"
                disabled={isLoading || otp.replace(/\D/g, '').length < 6}
                className="flex w-full items-center justify-center gap-2.5 rounded-lg py-2.5 text-sm font-semibold text-white transition-all disabled:cursor-not-allowed disabled:opacity-60 hover:enabled:bg-[#d93506]"
                style={{ background: '#fc3f07' }}
              >
                {isLoading ? (
                  <>
                    <svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Verifying…
                  </>
                ) : 'Verify code'}
              </button>

              {/* Resend */}
              <div className="text-center text-[13px] text-neutral-400">
                Didn&apos;t receive it?{' '}
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resendCooldown > 0 || isLoading}
                  className="font-semibold text-[#fc3f07] underline underline-offset-2 hover:text-[#d93506] disabled:cursor-not-allowed disabled:text-neutral-400 disabled:no-underline"
                >
                  {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend code'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => { setStep(1); setOtp(''); setStepState('idle'); setErrorMsg(''); }}
                className="flex w-full items-center justify-center gap-1.5 text-[13px] text-neutral-400 hover:text-neutral-600"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L7.414 9H15a1 1 0 110 2H7.414l2.293 2.293a1 1 0 010 1.414z" clipRule="evenodd" />
                </svg>
                Change email address
              </button>
            </form>
          )}

          {/* ── STEP 3 — New password ── */}
          {step === 3 && (
            <form onSubmit={handleResetPassword} noValidate className="space-y-5">
              {/* New password — same rules and feedback as the registration password step */}
              <div>
                <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-neutral-700">
                  New password <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); clearError(); }}
                    disabled={isLoading}
                    placeholder="Min. 8 characters"
                    aria-describedby="password-strength"
                    className="w-full rounded-lg border border-[#e0d5c8] bg-white px-3.5 py-2.5 pr-11 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition-colors focus:border-[#fc3f07] focus:ring-2 focus:ring-[#fc3f07]/20 disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff /> : <EyeOpen />}
                  </button>
                </div>

                {/* Strength bar */}
                {password.length > 0 && (
                  <div id="password-strength" className="mt-2.5" aria-live="polite">
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4].map((level) => (
                        <div
                          key={level}
                          className="h-1 flex-1 rounded-full transition-colors duration-300"
                          style={{ background: level <= strength.level ? STRENGTH_COLORS[strength.level] : '#e8e0d6' }}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <p className="mt-1 text-xs" style={{ color: STRENGTH_COLORS[strength.level] }}>
                      {strength.label} password
                    </p>
                  </div>
                )}
              </div>

              {/* Confirm password */}
              <div>
                <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-neutral-700">
                  Confirm new password <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => { setConfirmPassword(e.target.value); clearError(); }}
                    disabled={isLoading}
                    placeholder="Repeat your password"
                    aria-invalid={mismatch}
                    className="w-full rounded-lg border border-[#e0d5c8] bg-white px-3.5 py-2.5 pr-11 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition-colors focus:border-[#fc3f07] focus:ring-2 focus:ring-[#fc3f07]/20 disabled:opacity-60"
                    style={{ borderColor: mismatch ? '#ef4444' : undefined }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                    aria-label={showConfirm ? 'Hide password' : 'Show password'}
                    tabIndex={-1}
                  >
                    {showConfirm ? <EyeOff /> : <EyeOpen />}
                  </button>
                </div>
                {mismatch && (
                  <p className="mt-1.5 text-xs text-red-500" role="alert">Passwords don&apos;t match.</p>
                )}
                {!mismatch && confirmPassword.length > 0 && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-green-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Passwords match
                  </p>
                )}
              </div>

              {/* Requirements checklist */}
              <ul className="space-y-1.5 rounded-xl border border-[#e8e0d6] bg-[#fafaf8] p-4" aria-label="Password requirements">
                {[
                  { met: password.length >= 8, text: 'At least 8 characters' },
                  { met: /[A-Z]/.test(password), text: 'One uppercase letter' },
                  { met: /[0-9]/.test(password), text: 'One number' },
                  { met: /[^a-zA-Z0-9]/.test(password), text: 'One special character (recommended)' },
                ].map(({ met, text }) => (
                  <li key={text} className="flex items-center gap-2 text-xs">
                    <span
                      className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full"
                      style={{ background: met ? '#dcfce7' : '#f3ede4' }}
                      aria-hidden="true"
                    >
                      {met ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-2.5 w-2.5 text-green-600" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#ccc]" />
                      )}
                    </span>
                    <span style={{ color: met ? '#166534' : '#a09080' }}>{text}</span>
                  </li>
                ))}
              </ul>

              <button
                type="submit"
                disabled={isLoading || !password || password !== confirmPassword || password.length < 8}
                className="flex w-full items-center justify-center gap-2.5 rounded-lg py-2.5 text-sm font-semibold text-white transition-all disabled:cursor-not-allowed disabled:opacity-60 hover:enabled:bg-[#d93506]"
                style={{ background: '#fc3f07' }}
              >
                {isLoading ? (
                  <>
                    <svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Resetting password…
                  </>
                ) : 'Reset password'}
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
