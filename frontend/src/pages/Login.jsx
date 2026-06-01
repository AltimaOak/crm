import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { 
  Eye, 
  EyeOff, 
  Lock, 
  Mail, 
  ArrowRight, 
  Users 
} from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect directly to dashboard
  useEffect(() => {
    const isLoggedIn = localStorage.getItem('sevaDesk_isLoggedIn');
    if (isLoggedIn === 'true') {
      navigate('/dashboard');
    }
  }, [navigate]);

  const handleLogin = (e) => {
    e.preventDefault();
    setLoading(true);

    // Simulate network delay for authentication realism
    setTimeout(() => {
      if (email.trim() === 'admin@sevadesk.com' && password === 'admin123') {
        localStorage.setItem('sevaDesk_isLoggedIn', 'true');
        toast.success('Welcome back, Admin!', {
          icon: '👋',
          style: {
            borderRadius: '16px',
            background: '#0f172a',
            color: '#fff',
            fontSize: '14px',
            fontWeight: '600'
          }
        });
        navigate('/dashboard');
      } else {
        toast.error('Invalid email or password. Please try again.', {
          style: {
            borderRadius: '16px',
            background: '#e11d48',
            color: '#fff',
            fontSize: '14px',
            fontWeight: '600'
          }
        });
      }
      setLoading(false);
    }, 850);
  };

  const handleAutofillDemo = () => {
    setEmail('admin@sevadesk.com');
    setPassword('admin123');
    toast.success('Demo credentials loaded!', {
      style: {
        borderRadius: '12px',
        fontSize: '12px',
      }
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 relative bg-slate-50/50 dark:bg-slate-950 font-sans select-none overflow-hidden">
      
      {/* 1. Subtle, Mobile-friendly Ambient Glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.15, 0.25, 0.15],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-gradient-to-br from-brand-400 to-transparent blur-[80px] dark:from-brand-500/10"
        />
        <motion.div
          animate={{
            scale: [1.1, 1, 1.1],
            opacity: [0.2, 0.3, 0.2],
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 1.5,
          }}
          className="absolute -bottom-[10%] -right-[10%] w-[60%] h-[60%] rounded-full bg-gradient-to-tl from-sky-400 to-transparent blur-[100px] dark:from-sky-500/10"
        />
      </div>

      {/* 2. Responsive Login Card Wrapper */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md bg-white dark:bg-slate-900 sm:border sm:border-slate-100 sm:dark:border-slate-800/80 sm:rounded-3xl p-5 sm:p-10 sm:shadow-premium relative z-10"
      >
        
        {/* Centered Logo Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="bg-slate-50 dark:bg-slate-850 p-3 rounded-2xl border border-slate-100/50 dark:border-slate-800/50 shadow-soft mb-3.5">
            <img 
              src="/logo1.png" 
              alt="SevaDesk Logo" 
              className="h-12 w-auto object-contain dark:brightness-110" 
            />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-white tracking-tight">
            Welcome back
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5 font-medium max-w-[280px]">
            Access your support cockpit and manage customer incident pipelines.
          </p>
        </div>

        {/* Input Form */}
        <form onSubmit={handleLogin} className="space-y-4.5">
          {/* Email Address */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
              Work Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                <Mail size={16} />
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@sevadesk.com"
                required
                disabled={loading}
                className="w-full pl-10 pr-4 py-3 text-xs sm:text-sm bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-400/20 focus:border-brand-500 dark:focus:border-brand-400 transition-all text-slate-700 dark:text-slate-200"
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                Dashboard Password
              </label>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                <Lock size={16} />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                disabled={loading}
                className="w-full pl-10 pr-10 py-3 text-xs sm:text-sm bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-400/20 focus:border-brand-500 dark:focus:border-brand-400 transition-all text-slate-700 dark:text-slate-200"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-600 rounded-2xl shadow-soft hover:scale-[1.01] active:scale-95 disabled:opacity-50 disabled:scale-100 disabled:pointer-events-none transition-all mt-6"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Enter Support Workspace <ArrowRight size={16} className="ml-1" />
              </>
            )}
          </button>
        </form>

        {/* Demo Helper Panel */}
        <div className="mt-8 pt-6 border-t border-slate-50 dark:border-slate-850 flex flex-col items-center justify-center text-center">
          <div className="inline-flex items-center gap-1.5 bg-amber-500/10 text-amber-600 dark:bg-amber-500/5 dark:text-amber-400 border border-amber-500/20 rounded-full px-3 py-1 text-[10px] font-bold mb-2.5">
            <Users size={12} /> Preset Demo Account Active
          </div>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-normal max-w-[280px]">
            Explore the CRM cockpit instantly with preset administrator credentials.
          </p>
          <button
            type="button"
            onClick={handleAutofillDemo}
            className="text-xs text-brand-500 dark:text-brand-400 font-bold hover:text-brand-600 dark:hover:text-brand-350 transition-colors mt-2 flex items-center gap-1 hover:underline"
          >
            Auto-fill Credentials
          </button>
        </div>

      </motion.div>

      {/* Mobile Footer Credit */}
      <div className="absolute bottom-4 left-0 right-0 text-center text-[10px] text-slate-400 pointer-events-none">
        © 2026 SevaDesk Inc.
      </div>

    </div>
  );
}
