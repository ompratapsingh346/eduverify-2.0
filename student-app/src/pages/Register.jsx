import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Hash,
  BookOpen,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Fingerprint,
} from 'lucide-react';
import PrimaryButton from '../components/PrimaryButton';
import { registerStudent } from '../services/api';

export default function Register() {
  const navigate = useNavigate();

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    rollNumber: '',
    enrollment: '',
    email: '',
    course: 'B.Tech Computer Science & Engineering',
    semester: '7',
    section: 'A',
    password: '',
    confirmPassword: '',
    biometricConsent: true,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errorMessage) setErrorMessage('');
  };

  // Quick Demo Auto-Fill helper
  const handleQuickFill = () => {
    setFormData({
      fullName: 'Om Pratap Singh',
      rollNumber: '07',
      enrollment: '220XXXX',
      email: 'om.pratap@university.edu.in',
      course: 'B.Tech Computer Science & Engineering',
      semester: '7',
      section: 'A',
      password: 'student@2026',
      confirmPassword: 'student@2026',
      biometricConsent: true,
    });
    setErrorMessage('');
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    // Validations
    if (!formData.fullName.trim()) {
      setErrorMessage('Please enter your full name as per university records.');
      return;
    }
    if (!formData.rollNumber.trim()) {
      setErrorMessage('Please enter your class roll number.');
      return;
    }
    if (!formData.enrollment.trim()) {
      setErrorMessage('Please enter your university enrollment number.');
      return;
    }
    if (!formData.email.trim()) {
      setErrorMessage('Please provide your university email address.');
      return;
    }
    if (formData.password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter.');
      return;
    }
    if (!formData.biometricConsent) {
      setErrorMessage('Biometric attendance consent is required for EduVerify.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await registerStudent(formData);
      if (res.success) {
        setSuccessMessage('Student account created successfully! Redirecting...');
        setTimeout(() => {
          navigate('/');
        }, 1200);
      }
    } catch (err) {
      console.error(err);
      setErrorMessage('Registration failed. Please try again or contact IT helpdesk.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center items-center px-4 py-8 relative selection:bg-indigo-500 selection:text-white">
      {/* Soft atmospheric gradient circles */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-100/70 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-emerald-100/50 rounded-full blur-2xl pointer-events-none -z-10" />

      {/* Main Registration Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xl relative z-10 my-4"
      >
        {/* Brand & Portal Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 mb-3.5">
            <GraduationCap className="w-8 h-8 stroke-[2.2]" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight m-0">
            Student <span className="text-indigo-600">Self-Registration</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1 leading-relaxed">
            Create your official university ID & password for attendance verification.
          </p>
        </div>

        {/* Quick Demo Autofill helper button */}
        <div className="mb-4">
          <button
            type="button"
            onClick={handleQuickFill}
            className="w-full py-2 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100/80 border border-indigo-200 text-indigo-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Auto-Fill Sample Student Registration Data</span>
          </button>
        </div>

        {/* Success Alert */}
        <AnimatePresence>
          {successMessage && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 mb-4 shadow-xs"
            >
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
              <span>{successMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error Feedback */}
        <AnimatePresence>
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2 mb-4"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Self-Registration Form */}
        <form onSubmit={handleRegister} className="space-y-4">
          {/* Full Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="reg-fullname">
              Student Full Name *
            </label>
            <div className="relative flex items-center">
              <div className="absolute left-3.5 text-slate-400 pointer-events-none">
                <User className="w-4 h-4" />
              </div>
              <input
                id="reg-fullname"
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => handleChange('fullName', e.target.value)}
                placeholder="e.g. Om Pratap Singh"
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15 transition-all font-medium"
              />
            </div>
          </div>

          {/* Roll Number & Enrollment Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="reg-roll">
                Roll Number *
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3.5 text-slate-400 pointer-events-none">
                  <Hash className="w-4 h-4" />
                </div>
                <input
                  id="reg-roll"
                  type="text"
                  required
                  value={formData.rollNumber}
                  onChange={(e) => handleChange('rollNumber', e.target.value)}
                  placeholder="e.g. 07"
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15 transition-all font-mono font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="reg-enroll">
                Enrollment Number *
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3.5 text-slate-400 pointer-events-none">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <input
                  id="reg-enroll"
                  type="text"
                  required
                  value={formData.enrollment}
                  onChange={(e) => handleChange('enrollment', e.target.value)}
                  placeholder="e.g. 220XXXX"
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15 transition-all font-mono font-medium"
                />
              </div>
            </div>
          </div>

          {/* University Email */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="reg-email">
              University Email Address *
            </label>
            <div className="relative flex items-center">
              <div className="absolute left-3.5 text-slate-400 pointer-events-none">
                <Mail className="w-4 h-4" />
              </div>
              <input
                id="reg-email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="student@university.edu.in"
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15 transition-all font-medium"
              />
            </div>
          </div>

          {/* Course / Branch */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="reg-course">
              Academic Course / Branch *
            </label>
            <div className="relative flex items-center">
              <div className="absolute left-3.5 text-slate-400 pointer-events-none">
                <BookOpen className="w-4 h-4" />
              </div>
              <select
                id="reg-course"
                value={formData.course}
                onChange={(e) => handleChange('course', e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-300 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15 transition-all font-medium"
              >
                <option value="B.Tech Computer Science & Engineering">B.Tech Computer Science & Engineering</option>
                <option value="B.Tech Information Technology">B.Tech Information Technology</option>
                <option value="B.Tech Electronics & Communication">B.Tech Electronics & Communication</option>
                <option value="B.Tech Mechanical Engineering">B.Tech Mechanical Engineering</option>
                <option value="B.Tech Civil Engineering">B.Tech Civil Engineering</option>
                <option value="MCA Master of Computer Applications">MCA Master of Computer Applications</option>
              </select>
            </div>
          </div>

          {/* Semester & Section Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="reg-sem">
                Current Semester
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3.5 text-slate-400 pointer-events-none">
                  <Calendar className="w-4 h-4" />
                </div>
                <select
                  id="reg-sem"
                  value={formData.semester}
                  onChange={(e) => handleChange('semester', e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-300 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-indigo-600 transition-all font-medium"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>Semester {s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="reg-sec">
                Section
              </label>
              <select
                id="reg-sec"
                value={formData.section}
                onChange={(e) => handleChange('section', e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-300 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-indigo-600 transition-all font-medium"
              >
                {['A', 'B', 'C', 'D'].map((sec) => (
                  <option key={sec} value={sec}>Section {sec}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Password & Confirm Password */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="reg-pass">
                Create Password *
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3.5 text-slate-400 pointer-events-none">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="reg-pass"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  placeholder="Min 6 chars"
                  className="w-full pl-10 pr-10 py-2.5 rounded-2xl bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600 transition-all font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 text-slate-400 hover:text-slate-700 cursor-pointer p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="reg-confpass">
                Confirm Password *
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3.5 text-slate-400 pointer-events-none">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="reg-confpass"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={formData.confirmPassword}
                  onChange={(e) => handleChange('confirmPassword', e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-2xl bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600 transition-all font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 text-slate-400 hover:text-slate-700 cursor-pointer p-1"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Biometric Attendance Consent Checkbox */}
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">
            <input
              id="reg-biometric"
              type="checkbox"
              checked={formData.biometricConsent}
              onChange={(e) => handleChange('biometricConsent', e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500 accent-indigo-600 mt-0.5"
            />
            <label htmlFor="reg-biometric" className="text-xs text-slate-600 leading-relaxed cursor-pointer select-none">
              <span className="font-semibold text-slate-900 flex items-center gap-1">
                <Fingerprint className="w-3.5 h-3.5 text-emerald-600 inline" />
                Biometric Face ID & Attendance Consent
              </span>
              I authorize EduVerify to link my student ID with face recognition and classroom geo-fencing for verified attendance recording.
            </label>
          </div>

          {/* Submit Button */}
          <PrimaryButton
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            disabled={isLoading}
            className="py-3.5 tracking-wider uppercase font-bold text-sm shadow-xl shadow-indigo-600/25 mt-2"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                CREATING ACCOUNT...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <span>REGISTER STUDENT ACCOUNT</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            )}
          </PrimaryButton>
        </form>

        {/* Footer Link to Login */}
        <div className="mt-6 pt-4 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-600">
            Already registered your student account?{' '}
            <Link
              to="/login"
              className="text-indigo-600 hover:text-indigo-800 font-bold transition-colors inline-flex items-center gap-0.5"
            >
              <span>Login to Portal</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </p>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200 mt-4">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>EduVerify 2.0 University Portal</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
