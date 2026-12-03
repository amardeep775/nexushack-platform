import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Cpu, LayoutDashboard, LogIn, Menu, Rocket, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import GlowButton from './GlowButton';

const NAV_LINKS = [
  { label: 'About', hash: '#about' },
  { label: 'Themes', hash: '#themes' },
  { label: 'Schedule', hash: '#schedule' },
  { label: 'Prizes', hash: '#prizes' },
  { label: 'Sponsors', hash: '#sponsors' },
  { label: 'FAQ', hash: '#faq' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleHashClick = (hash) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
      return;
    }
    const el = document.querySelector(hash);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#040611]/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="group flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-indigo-500 to-cyan-400 shadow-[0_0_24px_-4px_rgba(99,102,241,0.8)] transition-transform duration-300 group-hover:scale-105">
            <Cpu className="h-5 w-5 text-white" />
            <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-pink-500 ring-2 ring-[#040611]" />
          </div>
          <div className="leading-tight">
            <span className="font-display text-lg font-bold tracking-tight text-white">
              NEXUS<span className="text-cyan-400">HACK</span>
            </span>
            <span className="block font-mono text-[10px] uppercase tracking-[0.22em] text-violet-300">
              2027 EDITION
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((item) => (
            <button
              key={item.hash}
              type="button"
              onClick={() => handleHashClick(item.hash)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <Link to={user.role === 'admin' ? '/admin' : '/team'}>
              <GlowButton size="sm" variant="primary">
                {user.role === 'admin' ? (
                  <ShieldCheck className="h-4 w-4" />
                ) : (
                  <LayoutDashboard className="h-4 w-4" />
                )}
                {user.role === 'admin' ? 'Admin Console' : 'Team Portal'}
              </GlowButton>
            </Link>
          ) : (
            <>
              <Link to="/login">
                <GlowButton size="sm" variant="secondary">
                  <LogIn className="h-4 w-4" />
                  Login
                </GlowButton>
              </Link>
              <Link to="/register">
                <GlowButton size="sm" variant="primary">
                  <Rocket className="h-4 w-4" />
                  Register Team
                </GlowButton>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-xl border border-white/10 bg-white/[0.05] p-2 text-slate-200 lg:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-white/10 bg-[#060919]/95 backdrop-blur-xl lg:hidden"
          >
            <div className="space-y-2 px-4 py-4">
              {NAV_LINKS.map((item) => (
                <button
                  key={item.hash}
                  type="button"
                  onClick={() => handleHashClick(item.hash)}
                  className="block w-full rounded-xl px-4 py-2.5 text-left text-sm font-medium text-slate-200 hover:bg-white/[0.06]"
                >
                  {item.label}
                </button>
              ))}
              <div className="grid grid-cols-2 gap-3 pt-3">
                {user ? (
                  <Link
                    to={user.role === 'admin' ? '/admin' : '/team'}
                    onClick={() => setMobileOpen(false)}
                    className="col-span-2"
                  >
                    <GlowButton className="w-full" size="md">
                      {user.role === 'admin' ? 'Admin Console' : 'Team Portal'}
                    </GlowButton>
                  </Link>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setMobileOpen(false)}>
                      <GlowButton variant="secondary" className="w-full" size="md">
                        Login
                      </GlowButton>
                    </Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)}>
                      <GlowButton variant="primary" className="w-full" size="md">
                        Register
                      </GlowButton>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
