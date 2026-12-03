import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown, Code2, Sparkles, Terminal, Zap } from 'lucide-react';
import { useCountdown } from '../../hooks/useCountdown';
import GlowButton from '../common/GlowButton';

export default function HeroSection({ config }) {
  const deadline = config?.registrationDeadline || '2027-03-15T23:59:59.000Z';
  const countdown = useCountdown(deadline);

  const countdownUnits = [
    { label: 'Days', value: countdown.days },
    { label: 'Hours', value: countdown.hours },
    { label: 'Minutes', value: countdown.minutes },
    { label: 'Seconds', value: countdown.seconds },
  ];

  const scrollToAbout = () => {
    const el = document.querySelector('#about');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="relative overflow-hidden pt-14 pb-20 sm:pt-20 sm:pb-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-semibold text-cyan-300 shadow-[0_0_24px_-6px_rgba(6,182,212,0.7)]">
              <Sparkles className="h-3.5 w-3.5 text-pink-400" />
              <span>36-HOUR GLOBAL AI &amp; DEEP TECH SPRINT • HYBRID 2027</span>
            </div>

            <h1 className="font-display text-4xl font-bold leading-[1.06] tracking-tight text-white sm:text-6xl lg:text-7xl">
              Architect the{' '}
              <span className="text-gradient-nexus">Autonomous Future</span> at{' '}
              <span className="text-white">{config?.hackathonName || 'NEXUSHACK 2027'}</span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Where elite student engineers, AI architects, and product designers converge to ship
              frontier agents, zero-knowledge protocols, and next-gen software in 36 unforgettable
              hours.
            </p>

            {/* Countdown */}
            <div className="mt-8">
              <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-violet-300">
                {countdown.expired ? 'Registration Window Closed' : 'Registration Closes In'}
              </p>
              <div className="grid max-w-md grid-cols-4 gap-3">
                {countdownUnits.map((unit) => (
                  <div
                    key={unit.label}
                    className="glass-panel rounded-2xl border border-white/10 px-3 py-3 text-center"
                  >
                    <div className="font-mono text-2xl font-bold text-white sm:text-3xl">
                      {String(unit.value).padStart(2, '0')}
                    </div>
                    <div className="mt-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hero Actions */}
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link to="/register">
                <GlowButton size="lg" variant="primary">
                  Register Now
                  <ArrowRight className="h-5 w-5" />
                </GlowButton>
              </Link>
              <GlowButton size="lg" variant="secondary" onClick={scrollToAbout}>
                Learn More
                <ChevronDown className="h-5 w-5" />
              </GlowButton>
            </div>
          </motion.div>

          {/* Right Column - Interactive Futuristic HUD Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="lg:col-span-5"
          >
            <div className="animated-gradient-border p-6 sm:p-8">
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-3 w-3 rounded-full bg-emerald-400 shadow-[0_0_12px_#10b981]" />
                  <span className="font-mono text-xs uppercase tracking-widest text-emerald-300">
                    {config?.registrationOpen === false
                      ? 'REGISTRATIONS PAUSED'
                      : 'LIVE REGISTRATION OPEN'}
                  </span>
                </div>
                <Terminal className="h-5 w-5 text-cyan-400" />
              </div>

              <div className="space-y-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>TOTAL PRIZE POOL</span>
                    <Zap className="h-4 w-4 text-amber-400" />
                  </div>
                  <div className="mt-1 font-display text-3xl font-bold text-white">$50,000+</div>
                  <p className="mt-1 text-xs text-slate-400">
                    Cash grants, GPU compute credits &amp; fast-track interviews
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="text-xs text-slate-400">Team Size</div>
                    <div className="mt-1 font-display text-2xl font-bold text-cyan-300">
                      {config?.minTeamSize || 2}–{config?.maxTeamSize || 4}
                    </div>
                    <div className="text-[11px] text-slate-400">Builders / team</div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="text-xs text-slate-400">Registered Teams</div>
                    <div className="mt-1 font-display text-2xl font-bold text-violet-300">
                      {config?.stats?.registeredTeams ?? 0}+
                    </div>
                    <div className="text-[11px] text-slate-400">Synced in real time</div>
                  </div>
                </div>

                <div className="rounded-xl border border-violet-500/25 bg-violet-500/10 p-4">
                  <div className="flex items-center gap-2 font-mono text-xs text-violet-200">
                    <Code2 className="h-4 w-4 text-pink-400" />
                    <span>nexushack init --team --sync-sheets</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    Instant unique Registration ID, encrypted Team Portal access, and automated
                    Google Sheets verification upon submission.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
