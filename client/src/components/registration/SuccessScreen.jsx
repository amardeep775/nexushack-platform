import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { ArrowRight, Check, CheckCircle2, Copy, FileSpreadsheet, LogIn } from 'lucide-react';
import GlowButton from '../common/GlowButton';

export default function SuccessScreen({ team }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    confetti({
      particleCount: 90,
      spread: 75,
      origin: { y: 0.6 },
      colors: ['#8b5cf6', '#06b6d4', '#ec4899', '#10b981'],
    });
  }, []);

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(team.registrationId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', duration: 0.5 }}
      className="animated-gradient-border p-8 text-center sm:p-10"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', delay: 0.15, stiffness: 220 }}
        className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 shadow-[0_0_40px_-4px_rgba(16,185,129,0.75)]"
      >
        <CheckCircle2 className="h-10 w-10 text-white" />
      </motion.div>

      <h2 className="mt-6 font-display text-3xl font-bold text-white">
        Registration Confirmed!
      </h2>
      <p className="mx-auto mt-2 max-w-lg text-sm text-slate-300">
        Welcome to <span className="font-semibold text-white">NexusHack 2027</span>,{' '}
        <span className="font-semibold text-cyan-300">{team.teamName}</span>! Your team profile has
        been saved and synced to our registration ledger.
      </p>

      {/* Registration ID Box */}
      <div className="mx-auto mt-7 max-w-md rounded-2xl border border-cyan-400/30 bg-cyan-500/10 p-5">
        <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-cyan-300">
          Unique Registration ID
        </span>
        <div className="mt-2 flex items-center justify-center gap-3">
          <span className="font-mono text-2xl font-bold tracking-wider text-white sm:text-3xl">
            {team.registrationId}
          </span>
          <button
            type="button"
            onClick={copyId}
            className="rounded-lg border border-white/15 bg-white/10 p-2 text-slate-200 transition hover:bg-white/20"
            title="Copy Registration ID"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300">
          <FileSpreadsheet className="h-3.5 w-3.5" />
          <span>
            Synced ({team.sheetSyncTarget || 'sheets'}) • Status: {team.status}
          </span>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link to="/login">
          <GlowButton size="lg">
            <LogIn className="h-4 w-4" />
            Log In to Team Portal
          </GlowButton>
        </Link>
        <Link to="/">
          <GlowButton size="lg" variant="secondary">
            Back to Home
            <ArrowRight className="h-4 w-4" />
          </GlowButton>
        </Link>
      </div>
    </motion.div>
  );
}
