import { motion } from 'framer-motion';
import { Award, Cpu, Globe2, Users } from 'lucide-react';
import GlassCard from '../common/GlassCard';

const HIGHLIGHTS = [
  {
    icon: Cpu,
    title: 'Production-First Engineering',
    description:
      'Skip slide-only pitches. Build working AI agents, APIs, and hardware/software prototypes mentored by staff engineers.',
    accent: 'text-violet-400 bg-violet-500/15 border-violet-500/30',
  },
  {
    icon: Users,
    title: 'Cross-Campus Collaboration',
    description:
      'Compete alongside top university builders across engineering, product design, and systems architecture.',
    accent: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/30',
  },
  {
    icon: Globe2,
    title: 'Hybrid Global Arena',
    description:
      'Join live at the Bengaluru Nexus Arena or build remotely from any campus worldwide with 24/7 Discord mentor rooms.',
    accent: 'text-pink-400 bg-pink-500/15 border-pink-500/30',
  },
  {
    icon: Award,
    title: 'Direct Startup & VC Access',
    description:
      'Winning teams pitch directly to seed-stage AI founders, engineering VPs, and developer cloud partners.',
    accent: 'text-amber-400 bg-amber-500/15 border-amber-500/30',
  },
];

export default function AboutSection({ config }) {
  return (
    <section id="about" className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-cyan-400">
            About The Hackathon
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-5xl">
            Built for Builders Who Ship Fast
          </h2>
          <p className="mt-4 text-base text-slate-300 sm:text-lg">
            NexusHack 2027 unites ambitious student teams for 36 hours of relentless prototyping,
            live infrastructure credits, and technical mentorship.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
              >
                <GlassCard className="h-full p-6">
                  <div
                    className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl border ${item.accent}`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.description}</p>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>

        {/* Live Telemetry Strip */}
        <div className="mt-10 grid gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:grid-cols-3">
          <div className="text-center">
            <div className="font-display text-3xl font-bold text-white">
              {config?.stats?.registeredTeams ?? 0}
            </div>
            <div className="mt-1 text-xs uppercase tracking-wider text-slate-400">
              Active Teams Registered
            </div>
          </div>
          <div className="text-center">
            <div className="font-display text-3xl font-bold text-cyan-400">
              {config?.stats?.totalParticipants ?? 0}
            </div>
            <div className="mt-1 text-xs uppercase tracking-wider text-slate-400">
              Verified Participants
            </div>
          </div>
          <div className="text-center">
            <div className="font-display text-3xl font-bold text-pink-400">
              {config?.stats?.collegesRepresented ?? 0}
            </div>
            <div className="mt-1 text-xs uppercase tracking-wider text-slate-400">
              Colleges &amp; Universities
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
