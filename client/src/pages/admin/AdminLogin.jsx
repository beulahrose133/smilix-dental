import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, Mail, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { BrandLogo } from '../../components/ui/BrandLogo';
import { Button } from '../../components/ui/Button';

export const AdminLogin = () => {
  const { isAuthenticated, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);

  const toast = useToast();
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login({ email, password });
      toast.success('Welcome back to Smilix Admin Desk.');
      navigate('/admin');
    } catch (err) {
      setShake(true);
      setTimeout(() => setShake(false), 450);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail('admin@smilix.com');
    setPassword('Admin@123');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-brand-navy flex flex-col">
      {/* Prominent top bar to return to the public website */}
      <header className="w-full px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between">
        <Link to="/">
          <BrandLogo size={32} />
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full bg-sky-50 border border-sky-200 px-4 py-2 text-xs font-bold text-brand-teal hover:bg-sky-100 transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Main Website
        </Link>
      </header>

      <div className="flex-1 grid lg:grid-cols-12">
        <div className="hidden lg:flex lg:col-span-6 flex-col justify-center p-12 bg-gradient-to-br from-sky-50 via-white to-teal-50/70 border-r border-slate-200">
          <div className="max-w-md mx-auto space-y-6 text-center">
            <div className="overflow-hidden rounded-3xl border border-slate-200 shadow-soft bg-white">
              <img
                src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=900&q=80"
                alt="Smilix Dental Hospital Studio"
                className="w-full h-72 object-cover"
              />
            </div>
            <div>
              <h2 className="font-display text-3xl font-extrabold text-brand-navy">
                Smilix Staff &amp; Admin Portal
              </h2>
              <p className="mt-2 text-sm text-brand-slate leading-relaxed">
                Manage Navalur clinic appointments, specialists, and patient inquiries in real time.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-12">
          <motion.div
            animate={shake ? { x: [-6, 6, -4, 4, 0] } : undefined}
            transition={{ duration: 0.35 }}
            className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-8 sm:p-10 shadow-soft space-y-6"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-teal">
                <ShieldCheck className="h-4 w-4" /> Staff Portal
              </span>
              <Link to="/" className="text-xs font-bold text-brand-sky hover:underline">
                Exit to Home
              </Link>
            </div>

            <div>
              <h1 className="font-display text-3xl font-extrabold text-brand-navy">
                Admin Sign In
              </h1>
              <p className="mt-1 text-xs text-brand-slate">
                Enter your hospital administrator credentials.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-brand-navy mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@smilix.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 py-3 text-sm text-brand-navy focus:bg-white focus:outline-none focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/15"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-navy mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPwd ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-11 py-3 text-sm text-brand-navy focus:bg-white focus:outline-none focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    aria-label="Toggle password visibility"
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-brand-navy"
                  >
                    {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" size="lg" loading={loading} className="w-full">
                Sign In to Dashboard
              </Button>
            </form>

            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 flex items-center justify-between gap-3">
              <div className="text-[11px]">
                <p className="font-bold text-brand-navy">Demo Admin Credentials</p>
                <p className="font-mono text-brand-teal font-semibold">
                  admin@smilix.com / Admin@123
                </p>
              </div>
              <button
                type="button"
                onClick={fillDemo}
                className="px-3.5 py-1.5 rounded-full bg-brand-teal text-white text-xs font-bold hover:bg-brand-tealDark transition shrink-0"
              >
                Auto-fill
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
