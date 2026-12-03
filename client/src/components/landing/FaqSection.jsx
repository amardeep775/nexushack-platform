import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'Who can participate in NexusHack 2027?',
    a: 'All college and university students (undergraduate, postgraduate, or recent graduates within 6 months) from any discipline are welcome to register.',
  },
  {
    q: 'How many members are allowed per team?',
    a: 'Team sizes are dynamically configured by the organizers (currently 2–4 members total, including the Team Leader). You can add or remove members during registration or inside the Team Portal while your status is Pending.',
  },
  {
    q: 'How do I confirm my registration was saved?',
    a: 'Every submission is validated by our backend and automatically recorded in our Google Sheets registration ledger before generating your unique NXH-2027 Registration ID.',
  },
  {
    q: 'Can we update our team details after registering?',
    a: 'Yes! Log in to the Team Portal using your Team Leader email and password to view your approval status, read organizer announcements, and update permitted team details.',
  },
  {
    q: 'Is there any registration fee?',
    a: 'Zero! NexusHack 2027 is completely free for all accepted teams, including API credits, meals for in-person attendees, and official swag.',
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" className="py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-violet-400">
            Frequently Asked Questions
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
            Everything You Need to Know
          </h2>
        </div>

        <div className="mt-10 space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className="glass-panel overflow-hidden rounded-2xl">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
                >
                  <span className="font-display text-base font-semibold text-white">{item.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-cyan-400 transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-white/10 px-6 py-4 text-sm leading-relaxed text-slate-300">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
