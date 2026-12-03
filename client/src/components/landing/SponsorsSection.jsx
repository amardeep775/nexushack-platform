import { motion } from 'framer-motion';

const SPONSORS = [
  { name: 'HYPERION AI', tier: 'Title Partner', glow: 'text-violet-300 border-violet-500/30' },
  { name: 'AETHER CLOUD', tier: 'Compute Partner', glow: 'text-cyan-300 border-cyan-500/30' },
  { name: 'QUANTUM LEDGER', tier: 'Gold Sponsor', glow: 'text-pink-300 border-pink-500/30' },
  { name: 'PULSE PAYMENTS', tier: 'FinTech Partner', glow: 'text-emerald-300 border-emerald-500/30' },
  { name: 'ORBITAL DEV', tier: 'Tooling Partner', glow: 'text-indigo-300 border-indigo-500/30' },
  { name: 'SYNAPSE LABS', tier: 'Research Partner', glow: 'text-amber-300 border-amber-500/30' },
];

export default function SponsorsSection() {
  return (
    <section id="sponsors" className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-cyan-400">
            Ecosystem Partners
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
            Backed by Industry Pioneers
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {SPONSORS.map((sponsor, idx) => (
            <motion.div
              key={sponsor.name}
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              whileHover={{ y: -4 }}
              className={`glass-panel flex flex-col items-center justify-center rounded-2xl border px-4 py-6 text-center ${sponsor.glow}`}
            >
              <span className="font-display text-sm font-bold tracking-wider">{sponsor.name}</span>
              <span className="mt-1.5 font-mono text-[10px] uppercase tracking-widest text-slate-400">
                {sponsor.tier}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
