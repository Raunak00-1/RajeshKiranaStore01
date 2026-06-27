/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LucideIcon } from './LucideIcon';
import { motion, AnimatePresence } from 'motion/react';

interface AuthProps {
  setActiveTab: (tab: string) => void;
}

type AuthMode = 'login' | 'signup' | 'forgot' | 'verify';

export const Auth: React.FC<AuthProps> = ({ setActiveTab }) => {
  const { login, signup, resetPassword, verifyEmail, addSystemNotification } = useApp();
  
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [verificationCode, setVerificationCode] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [signupPayload, setSignupPayload] = useState<any>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const success = await login(email, password, rememberMe);
      if (success) {
        setActiveTab('home');
      } else {
        setErrorMsg('Invalid email or password. Hint: admin@rajeshkirana.com / admin123 OR kiranastorerajesh@gmail.com.');
      }
    } catch (err) {
      setErrorMsg('Authentication error. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    // Pre-validation
    if (phone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit Indian phone number.');
      setLoading(false);
      return;
    }

    // Capture signup payload and trigger OTP verification state for realism!
    setTimeout(() => {
      setLoading(false);
      setSignupPayload({ fullName, email, phone, password });
      setMode('verify');
      addSystemNotification(
        'Email Passcode Sent',
        `A 6-digit verification pin has been dispatched to ${email}. Check your inbox!`,
        'account'
      );
    }, 1000);
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const isOk = await verifyEmail(verificationCode);
      if (isOk && signupPayload) {
        const result = await signup(
          signupPayload.fullName,
          signupPayload.email,
          signupPayload.phone,
          signupPayload.password
        );
        if (result.success) {
          addSystemNotification('Email Verified!', 'Your email has been confirmed. Enjoy secure shopping.', 'account');
          setActiveTab('home');
        } else {
          setErrorMsg(result.error || 'An account already exists with this email address.');
          setMode('signup');
        }
      } else {
        setErrorMsg('Invalid 6-digit code. Please enter 123456.');
      }
    } catch (err) {
      setErrorMsg('Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const sent = await resetPassword(email);
      if (sent) {
        addSystemNotification('Password recovery email dispatched.', `Check your inbox at ${email} for instruction keys.`, 'account');
        setMode('login');
      } else {
        setErrorMsg('No registered account was found with this email address.');
      }
    } catch (err) {
      setErrorMsg('Recovery failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-tr from-amber-50/20 via-white to-slate-100">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-100/80 relative overflow-hidden"
      >
        
        {/* Background visual designs */}
        <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-32 h-32 bg-orange-100 rounded-full blur-2xl opacity-40" />

        {/* Brand identity header */}
        <div className="text-center mb-8">
          <div className="p-3 bg-gradient-to-tr from-orange-500 to-amber-500 text-white rounded-2xl w-fit mx-auto shadow-md mb-3">
            <LucideIcon name="Store" size={24} />
          </div>
          <h2 className="font-display font-extrabold text-2xl text-slate-900 leading-tight">
            Rajesh Kirana Store
          </h2>
          <p className="text-xs text-slate-400 font-mono tracking-widest uppercase mt-0.5">
            ESTD 2004 • SECURE PORTAL
          </p>
        </div>

        {errorMsg && (
          <div className="mb-5 p-3.5 bg-red-50 text-red-600 rounded-2xl border border-red-100 text-xs font-semibold leading-relaxed flex gap-2.5 items-center">
            <LucideIcon name="AlertTriangle" size={16} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <AnimatePresence mode="wait">
          
          {/* LOGIN VIEW */}
          {mode === 'login' && (
            <motion.form
              key="login"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              onSubmit={handleLogin}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                    <LucideIcon name="Mail" size={16} />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="E.g., client@gmail.com"
                    className="block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/15 focus:border-orange-500 focus:bg-white"
                    required
                  />
                </div>
                <p className="text-[9px] text-slate-400 font-mono">Demo: `admin@rajeshkirana.com` or `kasaudhanraunak0001@gmail.com`</p>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                    <LucideIcon name="Key" size={16} />
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter security password"
                    className="block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/15 focus:border-orange-500 focus:bg-white"
                    required
                  />
                </div>
                <p className="text-[9px] text-slate-400 font-mono">Demo Password: `admin123` for Admin, or any password for Customer</p>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 text-slate-600 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-300 text-orange-500 focus:ring-orange-500 h-4 w-4"
                  />
                  Remember Me
                </label>
                <button
                  type="button"
                  onClick={() => setMode('forgot')}
                  className="text-orange-500 hover:text-orange-600 font-bold"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 mt-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold rounded-xl text-xs sm:text-sm shadow-lg shadow-orange-500/15 transition-all text-center flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Opening Secure Session...
                  </>
                ) : (
                  <>
                    <LucideIcon name="LogIn" size={16} />
                    Secure Sign In
                  </>
                )}
              </button>

              <div className="text-center text-xs text-slate-500 pt-4 border-t border-slate-50">
                New to our community?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('signup'); setErrorMsg(''); }}
                  className="text-orange-500 hover:text-orange-600 font-bold"
                >
                  Create Account
                </button>
              </div>
            </motion.form>
          )}

          {/* SIGNUP VIEW */}
          {mode === 'signup' && (
            <motion.form
              key="signup"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              onSubmit={handleSignupSubmit}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                    <LucideIcon name="User" size={16} />
                  </div>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="E.g., Ramesh Kumar"
                    className="block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/15 focus:border-orange-500 focus:bg-white"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                    <LucideIcon name="Mail" size={16} />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ramesh@gmail.com"
                    className="block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/15 focus:border-orange-500 focus:bg-white"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Phone Number</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                    <LucideIcon name="Phone" size={16} />
                  </div>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 9876543210"
                    className="block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/15 focus:border-orange-500 focus:bg-white"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Security Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                    <LucideIcon name="Key" size={16} />
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/15 focus:border-orange-500 focus:bg-white"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 mt-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold rounded-xl text-xs sm:text-sm shadow-lg shadow-orange-500/15 transition-all text-center flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Registering Account...
                  </>
                ) : (
                  <>
                    <LucideIcon name="UserPlus" size={16} />
                    Register & Verify
                  </>
                )}
              </button>

              <div className="text-center text-xs text-slate-500 pt-4 border-t border-slate-50">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('login'); setErrorMsg(''); }}
                  className="text-orange-500 hover:text-orange-600 font-bold"
                >
                  Sign In
                </button>
              </div>
            </motion.form>
          )}

          {/* FORGOT PASSWORD VIEW */}
          {mode === 'forgot' && (
            <motion.form
              key="forgot"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              onSubmit={handleForgotPassword}
              className="space-y-4"
            >
              <p className="text-xs text-slate-500 leading-relaxed">
                Enter your registered email address below. We will dispatch a recovery passcode link to restore your session immediately.
              </p>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                    <LucideIcon name="Mail" size={16} />
                  </div>
                  <input
                    type="email"
                    value={email}
                    placeholder="ramesh@gmail.com"
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/15 focus:border-orange-500 focus:bg-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="py-3 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 transition-colors"
                >
                  Back to Login
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  {loading ? 'Sending...' : 'Send Key'}
                </button>
              </div>
            </motion.form>
          )}

          {/* EMAIL VERIFICATION (OTP) VIEW */}
          {mode === 'verify' && (
            <motion.form
              key="verify"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              onSubmit={handleVerifyOTP}
              className="space-y-4"
            >
              <div className="p-4 bg-orange-50 text-orange-800 border border-orange-100 rounded-2xl text-xs leading-relaxed flex gap-2.5">
                <LucideIcon name="ShieldAlert" className="shrink-0 mt-0.5" size={16} />
                <span>
                  <strong>Sandbox Passcode Mode</strong>: We have simulated an email OTP dispatcher. Please enter code <strong>123456</strong> below to verify.
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block text-center">6-Digit Pin</label>
                <input
                  type="text"
                  maxLength={6}
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="------"
                  className="block w-40 mx-auto text-center font-mono font-extrabold text-2xl tracking-widest py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500/15 focus:border-orange-500 focus:bg-white"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className="py-3 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold rounded-xl text-xs shadow-md shadow-orange-100 transition-colors flex items-center justify-center"
                >
                  {loading ? 'Verifying...' : 'Confirm OTP'}
                </button>
              </div>
            </motion.form>
          )}

        </AnimatePresence>

      </motion.div>
    </div>
  );
};
