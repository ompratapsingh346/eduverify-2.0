import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck, User, Mail, Lock, Eye, EyeOff, Phone,
  Building2, BookOpen, Briefcase, CheckCircle2, ArrowRight,
  ArrowLeft, Zap, Camera
} from 'lucide-react';

const STEPS = ['Personal', 'Professional', 'Security'];

const DEPARTMENTS = ['Computer Science & Engineering', 'Mechanical Engineering', 'Civil Engineering', 'Electrical Engineering', 'Business Administration'];
const DESIGNATIONS = ['Assistant Professor', 'Associate Professor', 'Professor', 'Senior Lecturer', 'Lab Instructor'];

const blankForm = {
  fullName: '', email: '', phone: '',
  empId: '', department: '', designation: '', officeRoom: '', qualification: '',
  password: '', confirm: '',
};

export default function FacultyRegister() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(blankForm);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const set = (key, val) => { setForm(p => ({ ...p, [key]: val })); setErrors(p => ({ ...p, [key]: '' })); };

  const validateStep = () => {
    const e = {};
    if (step === 0) {
      if (!form.fullName.trim()) e.fullName = 'Full name is required';
      if (!form.email.trim()) e.email = 'Email is required';
      else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email address';
      if (!form.phone.trim()) e.phone = 'Phone number is required';
    }
    if (step === 1) {
      if (!form.empId.trim()) e.empId = 'Employee ID is required';
      if (!form.department) e.department = 'Select your department';
      if (!form.designation) e.designation = 'Select your designation';
    }
    if (step === 2) {
      if (!form.password) e.password = 'Password is required';
      else if (form.password.length < 8) e.password = 'Minimum 8 characters';
      if (!form.confirm) e.confirm = 'Please confirm your password';
      else if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const nextStep = () => { if (validateStep()) setStep(s => s + 1); };
  const prevStep = () => setStep(s => s - 1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep()) return;
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 1200));
    setSubmitting(false);
    setDone(true);
  };

  if (done) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-3xl border border-slate-200 shadow-xl p-10 text-center max-w-md w-full">
          <div className="w-20 h-20 rounded-full bg-emerald-50 border-2 border-emerald-200 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-10 h-10 text-emerald-600" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">Registration Submitted!</h2>
          <p className="text-sm text-slate-500 font-medium leading-relaxed mb-2">
            Your faculty account request has been submitted successfully.
          </p>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 text-left">
            <p className="text-xs font-bold text-amber-800 mb-1">⏳ Pending Admin Approval</p>
            <p className="text-xs text-amber-700 leading-relaxed">
              Your account must be verified and approved by the university administrator before you can log in. You will receive an email once approved.
            </p>
          </div>
          <div className="bg-slate-50 rounded-xl p-4 mb-6 text-left">
            <p className="text-xs font-bold text-slate-700 mb-2">Registered Details</p>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between"><span className="text-slate-500">Name</span><span className="font-semibold">{form.fullName}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Employee ID</span><span className="font-mono font-bold text-indigo-700">{form.empId}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Department</span><span className="font-semibold">{form.department}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Designation</span><span className="font-semibold">{form.designation}</span></div>
            </div>
          </div>
          <button onClick={() => navigate('/login')}
            className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold transition-all cursor-pointer shadow-lg shadow-indigo-200">
            Go to Login
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-[420px] shrink-0 bg-white border-r border-slate-200 p-10">
        <div>
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-md shadow-indigo-200">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-black text-slate-900 m-0">EduVerify</h1>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Faculty Portal</p>
            </div>
          </div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-tight mb-4">
            Join as a<br />Faculty Member.
          </h2>
          <p className="text-sm text-slate-500 font-medium leading-relaxed mb-8">
            Register your faculty account to start managing attendance, monitoring your classes, and viewing reports.
          </p>

          {/* Steps indicator */}
          <div className="space-y-3">
            {STEPS.map((s, i) => (
              <div key={s} className={`flex items-center gap-3 p-3 rounded-xl transition-all ${i === step ? 'bg-indigo-50 border border-indigo-200' : i < step ? 'opacity-60' : 'opacity-40'}`}>
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${i < step ? 'bg-emerald-500 text-white' : i === step ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                  {i < step ? '✓' : i + 1}
                </div>
                <div>
                  <p className={`text-xs font-bold ${i === step ? 'text-indigo-700' : 'text-slate-600'}`}>{s} Info</p>
                  <p className="text-[10px] text-slate-400">
                    {i === 0 ? 'Name, email, phone' : i === 1 ? 'Department, designation' : 'Create password'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-400">EduVerify 2.0 © 2026 — University Attendance System</p>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-6 overflow-y-auto">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-6 justify-center">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <span className="text-base font-black text-slate-900">EduVerify Faculty</span>
          </div>

          {/* Progress bar */}
          <div className="mb-6">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
              <span>Step {step + 1} of {STEPS.length} — {STEPS[step]} Info</span>
              <span className="text-indigo-600">{Math.round(((step) / STEPS.length) * 100)}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5">
              <motion.div className="h-1.5 rounded-full bg-indigo-600" animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }} transition={{ duration: 0.3 }} />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 pt-6 pb-2">
              <h2 className="text-lg font-bold text-slate-900 m-0">
                {step === 0 ? 'Personal Information' : step === 1 ? 'Professional Details' : 'Create Password'}
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {step === 0 ? 'Basic contact details for your faculty account' : step === 1 ? 'Your department and role at the university' : 'Set a secure password for your account'}
              </p>
            </div>

            <AnimatePresence mode="wait">
              <motion.form key={step} onSubmit={step === 2 ? handleSubmit : (e) => { e.preventDefault(); nextStep(); }}
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }} className="p-6 space-y-4">

                {step === 0 && (
                  <>
                    <Field label="Full Name" icon={User} error={errors.fullName} required>
                      <input value={form.fullName} onChange={e => set('fullName', e.target.value)} placeholder="Prof. Rajesh Kumar Sharma" className={input(errors.fullName)} />
                    </Field>
                    <Field label="University Email" icon={Mail} error={errors.email} required hint="Use your official university email">
                      <input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="name@university.edu" className={input(errors.email)} />
                    </Field>
                    <Field label="Phone Number" icon={Phone} error={errors.phone} required>
                      <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 98765 XXXXX" className={input(errors.phone)} />
                    </Field>
                  </>
                )}

                {step === 1 && (
                  <>
                    <Field label="Employee ID" icon={Briefcase} error={errors.empId} required hint="e.g. FAC-1024 (provided by university HR)">
                      <input value={form.empId} onChange={e => set('empId', e.target.value.toUpperCase())} placeholder="FAC-XXXX" className={input(errors.empId)} />
                    </Field>
                    <Field label="Department" icon={Building2} error={errors.department} required>
                      <select value={form.department} onChange={e => set('department', e.target.value)} className={input(errors.department)}>
                        <option value="">Select department...</option>
                        {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                      </select>
                    </Field>
                    <Field label="Designation" icon={BookOpen} error={errors.designation} required>
                      <select value={form.designation} onChange={e => set('designation', e.target.value)} className={input(errors.designation)}>
                        <option value="">Select designation...</option>
                        {DESIGNATIONS.map(d => <option key={d}>{d}</option>)}
                      </select>
                    </Field>
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Office Room" error={errors.officeRoom}>
                        <input value={form.officeRoom} onChange={e => set('officeRoom', e.target.value)} placeholder="Room 304" className={input()} />
                      </Field>
                      <Field label="Highest Qualification">
                        <input value={form.qualification} onChange={e => set('qualification', e.target.value)} placeholder="Ph.D, M.Tech..." className={input()} />
                      </Field>
                    </div>
                  </>
                )}

                {step === 2 && (
                  <>
                    <Field label="Password" icon={Lock} error={errors.password} required hint="Minimum 8 characters">
                      <div className="relative">
                        <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => set('password', e.target.value)} placeholder="Min 8 characters" className={`${input(errors.password)} pr-10`} />
                        <button type="button" onClick={() => setShowPass(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer">
                          {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </Field>
                    <Field label="Confirm Password" icon={Lock} error={errors.confirm} required>
                      <div className="relative">
                        <input type={showConfirm ? 'text' : 'password'} value={form.confirm} onChange={e => set('confirm', e.target.value)} placeholder="Re-enter password" className={`${input(errors.confirm)} pr-10`} />
                        <button type="button" onClick={() => setShowConfirm(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer">
                          {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </Field>
                    {/* Summary */}
                    <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 space-y-1.5">
                      <p className="text-xs font-bold text-indigo-800 mb-2">Registration Summary</p>
                      {[['Name', form.fullName], ['Email', form.email], ['Employee ID', form.empId], ['Department', form.department], ['Designation', form.designation]].map(([l, v]) => (
                        <div key={l} className="flex justify-between text-xs">
                          <span className="text-indigo-600 font-medium">{l}</span>
                          <span className="font-semibold text-indigo-900 truncate max-w-40">{v || '—'}</span>
                        </div>
                      ))}
                    </div>
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                      <p className="text-xs text-amber-800 font-medium">⏳ Your account will require admin approval before you can login.</p>
                    </div>
                  </>
                )}

                {/* Buttons */}
                <div className="flex gap-2 pt-1">
                  {step > 0 && (
                    <button type="button" onClick={prevStep} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer flex items-center justify-center gap-1.5">
                      <ArrowLeft className="w-4 h-4" /> Back
                    </button>
                  )}
                  <button type="submit" disabled={submitting}
                    className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold transition-all cursor-pointer shadow-md shadow-indigo-200 flex items-center justify-center gap-1.5 disabled:opacity-70">
                    {submitting ? 'Submitting...' : step < 2 ? <><span>Continue</span><ArrowRight className="w-4 h-4" /></> : <><span>Submit Registration</span><CheckCircle2 className="w-4 h-4" /></>}
                  </button>
                </div>
              </motion.form>
            </AnimatePresence>
          </div>

          <p className="text-center text-xs text-slate-500 font-medium mt-4">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-600 font-bold hover:text-indigo-800">Login here →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({ label, icon: Icon, error, required, hint, children }) {
  return (
    <div className="space-y-1">
      {label && <label className="block text-xs font-semibold text-slate-700">{label}{required && <span className="text-rose-500 ml-0.5">*</span>}</label>}
      {children}
      {hint && !error && <p className="text-[11px] text-slate-400">{hint}</p>}
      {error && <p className="text-[11px] text-rose-500 font-medium">{error}</p>}
    </div>
  );
}

function input(error) {
  return `w-full px-3 py-2.5 rounded-xl border text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 transition-all ${error ? 'border-rose-300 bg-rose-50 focus:border-rose-400 focus:ring-rose-100' : 'border-slate-300 bg-white focus:border-indigo-500 focus:ring-indigo-100'}`;
}
