import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Bot,
  ChevronRight,
  Coins,
  Leaf,
  Lock,
  Sparkles,
} from 'lucide-react';
import GlassCard from '../common/GlassCard';
import Modal from '../common/Modal';

const THEMES = [
  {
    name: 'AI & Autonomous Agents',
    icon: Bot,
    color: 'from-violet-500 to-indigo-500',
    tag: 'Track 01',
    summary: 'Multi-agent orchestration, code intelligence, and verifiable tool-calling systems.',
    problems: [
      'Autonomous incident-response agent that triages production logs and proposes verified patches.',
      'Domain-specific multimodal copilot for campus research labs or accessibility workflows.',
      'Real-time voice + vision agent with deterministic safety guardrails.',
    ],
  },
  {
    name: 'Web3 & Zero-Knowledge Security',
    icon: Lock,
    color: 'from-cyan-500 to-blue-600',
    tag: 'Track 02',
    summary: 'Privacy-preserving identity, ZK proofs, and resilient decentralized infrastructure.',
    problems: [
      'Zero-knowledge student credential verifier without exposing personal identity data.',
      'Smart-contract vulnerability scanner powered by symbolic analysis and LLMs.',
      'Decentralized compute coordination protocol for verifiable inference.',
    ],
  },
  {
    name: 'FinTech & Real-Time Payments',
    icon: Coins,
    color: 'from-emerald-500 to-teal-500',
    tag: 'Track 03',
    summary: 'Instant micro-settlement, fraud prevention, and intelligent personal treasury tools.',
    problems: [
      'Real-time anomaly detection engine for instant UPI / cross-border payment rails.',
      'Automated invoice factoring and cashflow copilot for student freelancers and startups.',
      'Programmable split-treasury dashboard for campus clubs and open-source collectives.',
    ],
  },
  {
    name: 'HealthTech & Bio-Intelligence',
    icon: Activity,
    color: 'from-rose-500 to-pink-500',
    tag: 'Track 04',
    summary: 'Preventive diagnostics, clinical workflow automation, and mental wellness companions.',
    problems: [
      'Multilingual triage assistant translating patient symptoms into structured clinical notes.',
      'Wearable biometric stream analyzer detecting early burnout or sleep-debt patterns.',
      'Privacy-first medication adherence & drug-interaction checker.',
    ],
  },
  {
    name: 'ClimateTech & Smart Grids',
    icon: Leaf,
    color: 'from-lime-500 to-emerald-500',
    tag: 'Track 05',
    summary: 'Carbon intelligence, campus energy optimization, and resilient supply-chain routing.',
    problems: [
      'Campus microgrid load-forecasting dashboard to reduce peak energy waste.',
      'Satellite + weather telemetry pipeline predicting urban heat islands or flood risk.',
      'Circular marketplace matching surplus lab/hardware components across universities.',
    ],
  },
  {
    name: 'Open Innovation',
    icon: Sparkles,
    color: 'from-fuchsia-500 to-purple-600',
    tag: 'Track 06',
    summary: 'Wildcard ideas across developer tools, spatial computing, edtech, and creative software.',
    problems: [
      'Interactive developer playground turning complex codebases into live visual walkthroughs.',
      'Next-gen adaptive learning studio for hands-on STEM simulations.',
      'Any bold moonshot that solves a real problem with high engineering craft.',
    ],
  },
];

export default function ThemesSection() {
  const [selectedTheme, setSelectedTheme] = useState(null);

  return (
    <section id="themes" className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-pink-400">
            Tracks &amp; Problem Statements
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-5xl">
            Choose Your Engineering Frontier
          </h2>
          <p className="mt-4 text-base text-slate-300">
            Click any track to inspect curated problem statements and judging focus areas.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {THEMES.map((theme, idx) => {
            const Icon = theme.icon;
            return (
              <motion.div
                key={theme.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
              >
                <GlassCard
                  onClick={() => setSelectedTheme(theme)}
                  className="group cursor-pointer p-6 transition hover:border-cyan-400/40"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${theme.color} shadow-lg`}
                    >
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <span className="font-mono text-xs text-slate-400">{theme.tag}</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-white group-hover:text-cyan-300">
                    {theme.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{theme.summary}</p>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 group-hover:text-cyan-300">
                    View Problem Statements
                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>
      </div>

      <Modal
        open={Boolean(selectedTheme)}
        onClose={() => setSelectedTheme(null)}
        title={selectedTheme?.name || ''}
        subtitle={selectedTheme?.tag}
      >
        {selectedTheme && (
          <div className="space-y-4">
            <p className="text-sm text-slate-300">{selectedTheme.summary}</p>
            <div className="space-y-3">
              <h4 className="font-mono text-xs uppercase tracking-wider text-cyan-400">
                Sample Problem Statements
              </h4>
              {selectedTheme.problems.map((prob, i) => (
                <div
                  key={prob}
                  className="rounded-xl border border-white/10 bg-white/[0.04] p-4 text-sm text-slate-200"
                >
                  <span className="mr-2 font-mono text-xs text-violet-400">0{i + 1}.</span>
                  {prob}
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
