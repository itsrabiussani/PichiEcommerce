import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { BD_DIVISIONS, validateBDPhone } from '../constants/bangladeshData';
import { PasswordStrengthIndicator, getPasswordStrength } from './PasswordStrengthIndicator';
import { X, Lock, Mail, Phone, User, ShieldCheck, CheckCircle2, ArrowRight, Sparkles, MapPin, AlertCircle, KeyRound, RefreshCw } from 'lucide-react';
import { Button } from './ui/Button';
import { motion, AnimatePresence } from 'framer-motion';

export const AuthModal: React.FC = () => {
  const { user, isAuthModalOpen, closeAuthModal, authMode, setAuthMode, login, signup, verifyPhoneOTP } = useAuth();

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [division, setDivision] = useState('Dhaka');
  const [password, setPassword] = useState('');

  // OTP Verification State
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
        setErrorMsg('Please enter both your Email and Mobile Phone Number.');
        return;
      }
      login(email, phone);
    } else {
      if (!name.trim()) {
        setErrorMsg('Please enter your full name.');
        return;
      }
      if (!validateBDPhone(phone)) {
        setErrorMsg('Please enter a valid 11-digit Bangladesh mobile number (e.g. 01712345678).');
        return;
      }
      
      const pRules = getPasswordStrength(password);
      if (!pRules.hasMinLength || pRules.score < 3) {
        setErrorMsg('Strong Password Required! Your password must be at least 8 characters long and contain uppercase, numbers, or symbols.');
        return;
      }

      const res = signup({ name, email, phone, division });
      if (res.success) {
        setStep('otp');
      } else {
        setErrorMsg(res.error || 'Signup failed.');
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
      }, 1500);
    } else {
      setErrorMsg('Invalid OTP code. Please enter demo code: 1234.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-md bg-slate-900 border border-purple-500/30 rounded-3xl shadow-2xl overflow-hidden p-6 sm:p-8 space-y-6"
      >
        {/* Close Button */}
        <button
          onClick={closeAuthModal}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 via-purple-600 to-pink-500 p-0.5 shadow-lg mx-auto">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-pink-400" />
            </div>
          </div>

          <h2 className="text-2xl font-black text-white">
            {step === 'otp' ? 'Verify Mobile Number' : authMode === 'signin' ? 'Sign In to PichiPie' : 'Create Customer Account'}
          </h2>
          <p className="text-xs text-slate-400">
            {step === 'otp'
              ? `We sent a 4-digit SMS OTP code to +880 ${phone || '017XXXXXXXX'}`
              : 'Required for placing Cash on Delivery orders & tracking parcels across BD'}
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/40 rounded-2xl flex items-start gap-2.5 text-xs text-rose-300">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* OTP VERIFICATION STEP */}
        {step === 'otp' ? (
          <form onSubmit={handleVerifyOTP} className="space-y-5">
            {otpSuccess ? (
              <div className="p-6 bg-emerald-950/80 border border-emerald-500/40 rounded-2xl text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto animate-bounce" />
                <h4 className="text-base font-black text-white">Mobile Verified!</h4>
                <p className="text-xs text-emerald-300">Welcome to PichiPie BD. Redirecting...</p>
              </div>
            ) : (
              <>
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-2">
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest block">DEMO OTP VERIFICATION HINT</span>
                  <div className="text-2xl font-mono font-black text-cyan-300 tracking-widest bg-slate-900 px-4 py-2 rounded-xl border border-cyan-500/30 inline-block">
                    1234
                  </div>
                  <p className="text-[11px] text-slate-400">Type 1234 below to verify your Bangladesh phone number.</p>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1.5">Enter 4-Digit Code *</label>
                  <input
                    type="text"
                    maxLength={4}
                    placeholder="1234"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-center text-xl font-mono font-black text-white focus:outline-none focus:border-pink-500 tracking-widest"
                  />
                </div>

                <Button variant="primary" size="lg" type="submit" className="w-full cursor-pointer">
                  <span>Verify Mobile Number</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                </Button>
              </>
            )}
          </form>
        ) : (
          /* FORM STEP (Sign In / Sign Up Switcher) */
          <div className="space-y-5">
            {/* Tab Switcher */}
            <div className="flex bg-slate-950 p-1 rounded-2xl border border-slate-800 text-xs font-bold">
              <button
                onClick={() => setAuthMode('signin')}
                className={`flex-1 py-2 rounded-xl transition-all ${
                  authMode === 'signin'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => setAuthMode('signup')}
                className={`flex-1 py-2 rounded-xl transition-all ${
                  authMode === 'signup'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Register Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {authMode === 'signup' && (
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Full Name *</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="e.g., Farhan Ahmed"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Email Address *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    placeholder="e.g., farhan@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">BD Mobile Number (OTP Verification) *</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    placeholder="e.g., 01712345678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500 font-mono"
                  />
                </div>
              </div>

              {authMode === 'signup' && (
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Delivery Division *</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <select
                      value={division}
                      onChange={(e) => setDivision(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-pink-500 appearance-none cursor-pointer"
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
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  {authMode === 'signup' ? 'Create Strong Account Password *' : 'Password *'}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
                  />
                </div>
                <PasswordStrengthIndicator password={password} />
              </div>

              <div className="pt-2">
                <Button variant="primary" size="lg" type="submit" className="w-full cursor-pointer">
                  <span>{authMode === 'signin' ? 'Sign In Now' : 'Send OTP Verification Code'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </form>
          </div>
        )}

      </motion.div>
    </div>
  );
};
