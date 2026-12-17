import React, { useState } from 'react';
import { m } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { BD_DIVISIONS, validateBDPhone } from '../constants/bangladeshData';
import { PasswordStrengthIndicator, getPasswordStrength } from './PasswordStrengthIndicator';
import {
  X,
  Mail,
  Phone,
  User,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  MapPin,
  AlertCircle,
  KeyRound,
} from 'lucide-react';
import { Button } from './ui/Button';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, authMode, setAuthMode, login, signup, verifyPhoneOTP } =
    useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [division, setDivision] = useState('Dhaka');
  const [password, setPassword] = useState('');

  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [otp, setOtp] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [otpSuccess, setOtpSuccess] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (authMode === 'signin') {
      if (!email.trim() || !phone.trim()) {
        setErrorMsg('Please enter both your email address and mobile phone number.');
        return;
      }
      login(email, phone);
    } else {
      if (!name.trim()) {
        setErrorMsg('Please enter your full name.');
        return;
      }
      if (!validateBDPhone(phone).isValid) {
        setErrorMsg('Please enter a valid 11-digit Bangladesh mobile number (e.g. 01712345678).');
        return;
      }

      const pRules = getPasswordStrength(password);
      if (!pRules.hasMinLength || pRules.score < 3) {
        setErrorMsg(
          'Password must be at least 8 characters and include uppercase letters, numbers, or symbols.'
        );
        return;
      }

      const res = signup({ name, email, phone, division });
      if (res.success) {
        setStep('otp');
      } else {
        setErrorMsg(res.error || 'Registration failed.');
      }
    }
  };

  const handleVerifyOTP = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const ok = verifyPhoneOTP(otp);
    if (ok) {
      setOtpSuccess(true);
      setTimeout(() => {
        setOtpSuccess(false);
        setStep('form');
        closeAuthModal();
      }, 1200);
    } else {
      setErrorMsg('Invalid verification code. Enter 1234 to complete demo verification.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-[#1A1A1A]/45">
      <m.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-md bg-white border border-[#1A1A1A]/15 rounded-2xl shadow-2xl overflow-hidden p-6 sm:p-8 space-y-6"
      >
        <button
          type="button"
          onClick={closeAuthModal}
          aria-label="Close sign in dialog"
          className="absolute top-4 right-4 p-2 text-[#767168] hover:text-[#1A1A1A] rounded-lg hover:bg-[#F3EFE8] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-1.5">
          <span className="font-serif text-xl font-semibold text-[#1A1A1A] block">
            Pichi<span className="text-[#9E2A2B]">Pie</span>
          </span>
          <h2 className="font-serif text-2xl font-semibold text-[#1A1A1A]">
            {step === 'otp'
              ? 'Verify Mobile Number'
              : authMode === 'signin'
              ? 'Sign in to your account'
              : 'Create a customer account'}
          </h2>
          <p className="text-xs text-[#4A4742]">
            {step === 'otp'
              ? `Enter the 4-digit verification code for ${phone || '017XXXXXXXX'}`
              : 'Required for placing Cash on Delivery orders and tracking parcels in Bangladesh'}
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-[#FEF2F2] border border-[#B91C1C]/20 rounded-xl flex items-start gap-2.5 text-xs text-[#B91C1C]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {step === 'otp' ? (
          <form onSubmit={handleVerifyOTP} className="space-y-5">
            {otpSuccess ? (
              <div className="p-6 bg-[#EDF7F2] border border-[#1F6F50]/25 rounded-xl text-center space-y-2">
                <CheckCircle2 className="w-9 h-9 text-[#1F6F50] mx-auto" />
                <h4 className="text-base font-semibold text-[#1A1A1A]">Mobile Verified</h4>
                <p className="text-xs text-[#1F6F50]">Redirecting to your session...</p>
              </div>
            ) : (
              <>
                <div className="p-4 rounded-xl bg-[#F3EFE8] border border-[#1A1A1A]/10 text-center space-y-1.5">
                  <span className="text-[11px] font-medium text-[#767168] block">
                    Demo Verification Code
                  </span>
                  <div className="text-xl font-mono font-semibold text-[#1A1A1A] tracking-widest bg-white px-4 py-1.5 rounded-lg border border-[#1A1A1A]/12 inline-block">
                    1234
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#1A1A1A] block mb-1.5">
                    4-Digit Code
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    placeholder="1234"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-4 py-3 text-center text-xl font-mono font-semibold text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B] tracking-widest"
                  />
                </div>

                <Button variant="primary" size="lg" type="submit" className="w-full">
                  <span>Verify Mobile Number</span>
                  <ShieldCheck className="w-4 h-4" />
                </Button>
              </>
            )}
          </form>
        ) : (
          <div className="space-y-5">
            <div className="flex bg-[#F3EFE8] p-1 rounded-xl border border-[#1A1A1A]/10 text-xs font-medium">
              <button
                type="button"
                onClick={() => setAuthMode('signin')}
                className={`flex-1 py-2 rounded-lg transition-colors cursor-pointer ${
                  authMode === 'signin'
                    ? 'bg-white text-[#1A1A1A] shadow-sm font-semibold'
                    : 'text-[#4A4742] hover:text-[#1A1A1A]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('signup')}
                className={`flex-1 py-2 rounded-lg transition-colors cursor-pointer ${
                  authMode === 'signup'
                    ? 'bg-white text-[#1A1A1A] shadow-sm font-semibold'
                    : 'text-[#4A4742] hover:text-[#1A1A1A]'
                }`}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {authMode === 'signup' && (
                <div>
                  <label className="text-xs font-medium text-[#1A1A1A] block mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#767168] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Farhan Ahmed"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#1A1A1A] placeholder-[#767168] focus:outline-none focus:border-[#9E2A2B]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-medium text-[#1A1A1A] block mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#767168] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    placeholder="farhan@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#1A1A1A] placeholder-[#767168] focus:outline-none focus:border-[#9E2A2B]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#1A1A1A] block mb-1">
                  Bangladesh Mobile Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#767168] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    placeholder="01712345678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#1A1A1A] placeholder-[#767168] focus:outline-none focus:border-[#9E2A2B] font-mono"
                  />
                </div>
              </div>

              {authMode === 'signup' && (
                <div>
                  <label className="text-xs font-medium text-[#1A1A1A] block mb-1">
                    Delivery Division
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-[#767168] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <select
                      value={division}
                      onChange={(e) => setDivision(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B] cursor-pointer"
                    >
                      {BD_DIVISIONS.map((div) => (
                        <option key={div} value={div}>
                          {div} Division
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-medium text-[#1A1A1A] block mb-1">
                  {authMode === 'signup' ? 'Create Password' : 'Password'}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#767168] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    placeholder="Minimum 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#1A1A1A] placeholder-[#767168] focus:outline-none focus:border-[#9E2A2B]"
                  />
                </div>
                <PasswordStrengthIndicator password={password} />
              </div>

              <div className="pt-2">
                <Button variant="primary" size="lg" type="submit" className="w-full">
                  <span>{authMode === 'signin' ? 'Sign In' : 'Continue to Verification'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </form>
          </div>
        )}
      </m.div>
    </div>
  );
};
