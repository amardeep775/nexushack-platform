import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertCircle, Eye, EyeOff, Lock, Mail, ShieldCheck, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';
import GlassCard from '../components/common/GlassCard';
import GlowButton from '../components/common/GlowButton';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'admin' ? 'admin' : 'team';

  const [role, setRole] = useState(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { user, login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate(user.role === 'admin' ? '/admin' : '/team', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await login({ email: email.trim().toLowerCase(), password, role });
      addToast(
        role === 'admin'
          ? 'Welcome back to the Admin Command Console.'
          : `Welcome back, ${res.user?.teamName || 'Team'}!`,
        'success'
      );
      navigate(role === 'admin' ? '/admin' : '/team', { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-md items-center px-4 py-14">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full"
      >
        <div className="mb-7 text-center">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-cyan-400">
            Secure Portal Access
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-white">
            Sign In to NexusHack
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Select your portal role below to continue.
          </p>
        </div>

        <GlassCard gradientBorder hover={false} className="p-6 sm:p-8">
          {/* Role Switcher */}
          <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-white/[0.04] p-1">
            <button
              type="button"
              onClick={() => {
                setRole('team');
                setError('');
              }}
              className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition ${
                role === 'team'
                  ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-lg'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Users className="h-4 w-4" />
              Team Login
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('admin');
                setError('');
              }}
              className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition ${
                role === 'admin'
                  ? 'bg-gradient-to-r from-pink-600 to-violet-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              Admin Login
            </button>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                {role === 'admin' ? 'Admin Email' : 'Team Leader Email'}
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={role === 'admin' ? 'admin@nexushack.dev' : 'leader@university.edu'}
                  className="w-full rounded-xl border border-white/15 bg-white/[0.04] py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-white/15 bg-white/[0.04] py-3 pl-10 pr-11 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  aria-label="Toggle password"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <GlowButton type="submit" className="mt-2 w-full" size="lg" loading={submitting}>
              {role === 'admin' ? 'Access Admin Console' : 'Sign In to Team Portal'}
            </GlowButton>
          </form>

          {role === 'team' && (
            <p className="mt-5 text-center text-xs text-slate-400">
              Haven&apos;t registered your team yet?{' '}
              <Link to="/register" className="font-semibold text-cyan-400 hover:underline">
                Register now
              </Link>
            </p>
          )}
        </GlassCard>
      </motion.div>
    </div>
  );
}
