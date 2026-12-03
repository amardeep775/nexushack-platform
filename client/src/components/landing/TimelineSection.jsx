import { motion } from 'framer-motion';
import { Calendar, CheckCircle2, Code, Flag, Trophy } from 'lucide-react';

const PHASES = [
  {
    phase: 'PHASE 01 • NOW — MAR 15',
    title: 'Team Registration & Verification',
    description:
      'Form teams of 2–4 builders, select your frontier track, and receive instant Registration ID verification synced to our live registry.',
    icon: Calendar,
    badge: 'Open Now',
  },
  {
    phase: 'PHASE 02 • MAR 20',
    title: 'Shortlist & Portal Activation',
    description:
      'Approved teams unlock cloud GPU vouchers, API starter keys, and pre-event architecture clinics inside the Team Portal.',
    icon: CheckCircle2,
    badge: 'Review',
  },
  {
    phase: 'PHASE 03 • MAR 27 (09:00)',
    title: 'Opening Keynote & 36-Hour Sprint Kickoff',
    description:
      'Keynote unveiling secret sponsor bounties, team check-in, and the official start of the 36-hour engineering marathon.',
    icon: Flag,
    badge: 'Day 1',
  },
  {
    phase: 'PHASE 04 • MAR 28 (MIDNIGHT)',
    title: 'Mentor Office Hours & Checkpoint Reviews',
    description:
      '1-on-1 architecture reviews with AI & systems mentors, midnight pizza drops, and live security/UX audits.',
    icon: Code,
    badge: 'Day 2',
  },
  {
    phase: 'PHASE 05 • MAR 28 (19:00)',
    title: 'Live Demo Day & Grand Finale',
    description:
      'Top 10 finalists present live product demos on the main stage before industry judges, followed by awards & celebration.',
    icon: Trophy,
    badge: 'Finale',
  },
];

export default function TimelineSection() {
  return (
    <section id="schedule" className="py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-violet-400">
            Event Schedule
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-5xl">
            From Registration to Demo Day
          </h2>
        </div>

        <div className="relative mt-14 space-y-6 before:absolute before:left-6 before:top-2 before:bottom-2 before:w-px before:bg-gradient-to-b before:from-violet-500 before:via-cyan-400 before:to-pink-500 sm:before:left-1/2">
          {PHASES.map((item, idx) => {
            const Icon = item.icon;
            const isLeft = idx % 2 === 0;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className={`relative flex items-start gap-6 sm:items-center ${
                  isLeft ? 'sm:flex-row' : 'sm:flex-row-reverse'
                }`}
              >
                <div className="hidden w-1/2 sm:block" />

                <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-cyan-400/50 bg-[#090d1f] text-cyan-300 shadow-[0_0_24px_-4px_rgba(6,182,212,0.75)]">
                  <Icon className="h-5 w-5" />
                </div>

                <div className="glass-panel w-full rounded-2xl p-6 sm:w-1/2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-cyan-300">
                      {item.phase}
                    </span>
                    <span className="rounded-full border border-violet-500/30 bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-medium text-violet-200">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-white">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{item.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
