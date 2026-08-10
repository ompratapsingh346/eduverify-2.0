import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

import { motion, AnimatePresence } from 'framer-motion';
import {
  Eye,
  EyeOff,
  ShieldCheck,
  Lock,
  Mail,
  User,
  GraduationCap,
  Sparkles,
  AlertCircle,
  HelpCircle,

  X,
  ArrowRight,
} from 'lucide-react';
import PrimaryButton from '../components/PrimaryButton';
import { loginStudent, loginGoogleStudent } from '../services/api';

export default function Login() {
  const navigate = useNavigate();

  // Login Mode: 'id' (Student Roll / Enrollment) or 'email' (University Email)
  const [loginMode, setLoginMode] = useState('id');
  const [studentId, setStudentId] = useState('220XXXX');
  const [email, setEmail] = useState('om.pratap@university.edu.in');
  const [password, setPassword] = useState('student@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showForgotModal, setShowForgotModal] = useState(false);

  // Quick Demo Autofill handler
  const handleQuickFill = () => {
    setLoginMode('id');
    setStudentId('220XXXX');
    setEmail('om.pratap@university.edu.in');
    setPassword('student@2026');
    setErrorMessage('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (loginMode === 'id' && !studentId.trim()) {
      setErrorMessage('Please enter your Student ID or Roll Number.');
      return;
    }

    if (loginMode === 'email' && !email.trim()) {
      setErrorMessage('Please enter your University Email.');
      return;
    }

    if (!password) {
      setErrorMessage('Please enter your password.');
      return;
    }

    setIsLoading(true);
    try {
      await loginStudent({
        identifier: loginMode === 'id' ? studentId : email,
        password,
      });
      navigate('/');
    } catch (err) {
      console.error(err);
      setErrorMessage('Authentication failed. Please check credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center items-center px-4 py-8 relative selection:bg-indigo-500 selection:text-white">
      {/* Soft atmospheric gradient circles */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-100/70 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-blue-100/50 rounded-full blur-2xl pointer-events-none -z-10" />

      {/* Main Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-sm bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xl relative z-10"
      >
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 mb-3.5">
            <GraduationCap className="w-8 h-8 stroke-[2.2]" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight m-0">
            Edu<span className="text-indigo-600">Verify</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1 leading-relaxed">
            Your attendance, <span className="text-indigo-600 font-semibold">simplified.</span>
          </p>
        </div>

        {/* Tab Toggle: Student ID vs Email */}
        <div className="flex items-center p-1 rounded-2xl bg-slate-100 border border-slate-200 mb-4 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setLoginMode('id')}
            className={`flex-1 py-2 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              loginMode === 'id'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Student ID / Roll</span>
          </button>

          <button
            type="button"
            onClick={() => setLoginMode('email')}
            className={`flex-1 py-2 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              loginMode === 'email'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>University Email</span>
          </button>
        </div>

        {/* Error Feedback */}
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2 mb-4"
          >
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMessage}</span>
          </motion.div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          {/* Identifier Input (Student ID or Email) */}
          {loginMode === 'id' ? (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="student-id">
                Student ID / Roll Number
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3.5 text-slate-400 pointer-events-none">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="student-id"
                  type="text"
                  required
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="e.g. 220XXXX or Roll 07"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15 transition-all font-medium"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="student-email">
                University Email Address
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3.5 text-slate-400 pointer-events-none">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="student-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="om.pratap@university.edu.in"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15 transition-all font-medium"
                />
              </div>
            </div>
          )}

          {/* Password Input with Show/Hide */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-700" htmlFor="student-password">
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative flex items-center">
              <div className="absolute left-3.5 text-slate-400 pointer-events-none">
                <Lock className="w-4 h-4" />
              </div>
              <input
                id="student-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-11 py-3 rounded-2xl bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15 transition-all font-medium"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer p-1"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Remember Me Toggle */}
          <div className="flex items-center justify-between text-xs pt-0.5">
            <label className="flex items-center gap-2 text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded-md text-indigo-600 border-slate-300 focus:ring-indigo-500 accent-indigo-600"
              />
              <span>Remember this device</span>
            </label>
          </div>

          {/* Primary Login Button */}
          <PrimaryButton
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            disabled={isLoading}
            className="py-3.5 tracking-wider uppercase font-bold text-sm shadow-xl shadow-indigo-600/25"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                VERIFYING ACCESS...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <span>LOGIN TO PORTAL</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            )}
          </PrimaryButton>
        </form>

        {/* ── OR Divider ── */}
        <div className="flex items-center gap-3 my-4">
          <div className="flex-1 h-px bg-slate-200" />
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">or continue with</span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>

        {/* ── Google Sign-In Button ── */}
        <button
          type="button"
          onClick={async () => {
            setIsLoading(true);
            setErrorMessage('');
            try {
              await loginGoogleStudent();
              navigate('/');
            } catch (err) {
              console.error(err);
              setErrorMessage('Google authentication failed. Please try again.');
            } finally {
              setIsLoading(false);
            }
          }}
          className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-2xl border-2 border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] transition-all cursor-pointer shadow-xs group"
        >
          {/* Google official SVG logo */}
          <svg width="18" height="18" viewBox="0 0 48 48" className="shrink-0">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            <path fill="none" d="M0 0h48v48H0z"/>
          </svg>
          <span className="text-sm font-semibold text-slate-700 group-hover:text-slate-900 transition-colors">Continue with Google</span>
        </button>

        {/* Quick Demo Autofill helper button */}
        <div className="mt-3 pt-3.5 border-t border-slate-100">
          <button
            type="button"
            onClick={handleQuickFill}
            className="w-full py-2 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100/80 border border-indigo-200 text-indigo-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Auto-Fill Demo Student (Roll 07)</span>
          </button>
        </div>

        {/* Self-Registration Navigation */}
        <div className="mt-3 text-center">
          <p className="text-xs text-slate-600">
            New student on campus?{' '}
            <Link
              to="/register"
              className="text-indigo-600 hover:text-indigo-800 font-bold transition-colors inline-flex items-center gap-0.5"
            >
              <span>Register Student Account</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </p>
        </div>

        {/* Security & Student Portal Footer */}
        <div className="mt-4 pt-3 border-t border-slate-100 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>EduVerify 2.0 Encrypted Login</span>
          </div>

          <p className="text-[11px] text-slate-400 mt-2.5">
            Main North Campus • Department of Computer Science
          </p>
        </div>

      </motion.div>

      {/* Forgot Password Modal */}
      <AnimatePresence>
        {showForgotModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm bg-white rounded-3xl p-6 border border-slate-200 shadow-2xl space-y-3.5"
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h3 className="text-base font-bold text-slate-900 tracking-tight m-0 flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-indigo-600" />
                  Forgot Password?
                </h3>
                <button
                  onClick={() => setShowForgotModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                For student attendance security and biometric identity protection, password resets require verification by your department administrator.
              </p>

              <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-100 text-xs text-indigo-900 space-y-1">
                <div><strong>Campus IT Helpdesk:</strong> Room 102, Admin Block</div>
                <div><strong>Email:</strong> support@university.edu.in</div>
                <div><strong>Roll No Helpline:</strong> +91 98765 00000</div>
              </div>

              <div className="pt-2">
                <PrimaryButton
                  variant="primary"
                  size="md"
                  fullWidth
                  onClick={() => setShowForgotModal(false)}
                >
                  Understood
                </PrimaryButton>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
