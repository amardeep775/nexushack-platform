import { motion } from 'framer-motion';
import { Crown, Gift, Medal, Star } from 'lucide-react';
import GlassCard from '../common/GlassCard';

const PRIZES = [
  {
    rank: '1st Runner-Up',
    amount: '$12,000',
    icon: Medal,
    gradient: 'from-cyan-400 to-blue-500',
    perks: ['Cash Grant + $5,000 Cloud Credits', 'Fast-track Engineering Interviews', 'Exclusive Hardware Kit'],
    featured: false,
  },
  {
    rank: 'Grand Champion',
    amount: '$25,000',
    icon: Crown,
    gradient: 'from-violet-500 via-pink-500 to-amber-400',
    perks: [
      '$25,000 Equity-Free Cash Grant',
      '$15,000 AI Compute & API Credits',
      'Direct VC Demo Pitch & Incubation',
      'NexusHack 2027 Championship Trophy',
    ],
    featured: true,
  },
  {
    rank: '2nd Runner-Up',
    amount: '$7,500',
    icon: Star,
    gradient: 'from-pink-500 to-rose-500',
    perks: ['Cash Grant + $3,000 Cloud Credits', '1-on-1 Founder Mentorship', 'Official Swag & Certificates'],
    featured: false,
  },
];

export default function PrizesSection() {
  return (
    <section id="prizes" className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-amber-300">
            Prizes &amp; Rewards
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-5xl">
            Over $50,000 in Grants &amp; Perks
          </h2>
          <p className="mt-4 text-base text-slate-300">
            Plus $5,500+ in special category bounties for Best UI/UX, Best First-Time Hackers, and
            Best Open-Source Tooling.
          </p>
        </div>

        <div className="mt-14 grid items-center gap-6 lg:grid-cols-3">
          {PRIZES.map((prize, idx) => {
            const Icon = prize.icon;
            return (
              <motion.div
                key={prize.rank}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.1 }}
              >
                <GlassCard
                  gradientBorder={prize.featured}
                  className={`p-7 ${prize.featured ? 'lg:-translate-y-4' : ''}`}
                >
                  <div
                    className={`mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${prize.gradient} shadow-xl`}
                  >
                    <Icon className="h-7 w-7 text-white" />
                  </div>
                  <div className="font-mono text-xs uppercase tracking-widest text-slate-400">
                    {prize.rank}
                  </div>
                  <div className="mt-2 font-display text-4xl font-bold text-white">
                    {prize.amount}
                  </div>
                  <ul className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm text-slate-300">
                    {prize.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-2.5">
                        <Gift className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
