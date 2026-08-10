import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Eye, EyeOff, Lock, Mail, Zap, AlertCircle } from 'lucide-react';
import { loginAdmin, loginGoogleAdmin } from '../services/api';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@eduverify.local');
  const [password, setPassword] = useState('Admin@2026');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);
    try {
      const res = await loginAdmin({ email: email || 'admin@eduverify.local', password });
      if (res.success) {
        navigate('/');
      } else {
        setErrorMessage(res.message || 'Authentication failed');
      }
    } catch (err) {
      console.error(err);
      setErrorMessage(err.message || 'Authentication failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const demoFill = () => {
    setEmail('admin@eduverify.local');
    setPassword('Admin@2026');
    setErrorMessage('');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Left branding panel */}
      <div className="hidden lg:flex flex-col justify-center px-16 w-[480px] shrink-0 bg-white border-r border-slate-200">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-md shadow-indigo-600/20">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight m-0">EduVerify</h1>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Administration Portal</p>
          </div>
        </div>
        <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-tight mb-4">
          Manage your<br />university.
        </h2>
        <p className="text-sm text-slate-500 font-medium leading-relaxed mb-8">
          Monitor your campus. Control attendance.<br />
          Full visibility across departments, faculty, and students.
        </p>
        <div className="space-y-3">
          {['Real-time attendance monitoring', 'Biometric verification tracking', 'Department-wide analytics', 'Audit logs & compliance'].map((f) => (
            <div key={f} className="flex items-center gap-2 text-xs text-slate-600 font-medium">
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
              {f}
            </div>
          ))}
        </div>
      </div>

      {/* Right login form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-black text-slate-900">EduVerify Admin</span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-900 m-0">Welcome back</h2>
              <p className="text-xs text-slate-500 font-medium mt-1">Sign in to your administrator account</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="admin@eduverify.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10"
                  />
                  <button type="button" onClick={() => setShowPass(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer">
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="text-right mt-1">
                  <button type="button" className="text-[11px] text-indigo-600 hover:text-indigo-800 font-medium cursor-pointer">Forgot password?</button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/20 active:scale-98 disabled:opacity-70 cursor-pointer"
              >
                {loading ? 'Signing in...' : 'LOGIN'}
              </button>
            </form>

            {/* ── OR Divider ── */}
            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">or</span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>

            {/* ── Google Sign-In Button ── */}
            <button
              type="button"
              onClick={async () => {
                setLoading(true);
                setErrorMessage('');
                try {
                  await loginGoogleAdmin();
                  navigate('/');
                } catch (err) {
                  console.error(err);
                  setErrorMessage('Google authentication failed. Please try again.');
                } finally {
                  setLoading(false);
                }
              }}
              className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] transition-all cursor-pointer group"
            >
              <svg width="16" height="16" viewBox="0 0 48 48" className="shrink-0">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                <path fill="none" d="M0 0h48v48H0z"/>
              </svg>
              <span className="text-xs font-semibold text-slate-700 group-hover:text-slate-900 transition-colors">Continue with Google</span>
            </button>

            <div className="mt-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={demoFill}
                className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                Quick Demo Fill (Admin Access)
              </button>
            </div>
          </div>

          <p className="text-center text-[11px] text-slate-400 font-medium mt-4">
            EduVerify 2.0 — University Administration System
          </p>
          <p className="text-center text-xs text-slate-500 font-medium mt-2">
            New admin?{' '}
            <Link to="/register" className="text-indigo-600 font-bold hover:text-indigo-800">Create admin account →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
