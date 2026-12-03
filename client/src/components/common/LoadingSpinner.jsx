import { motion } from 'framer-motion';

export default function LoadingSpinner({ label = 'Loading NexusHack...' }) {
  return (
    <div className="flex min-h-[45vh] flex-col items-center justify-center gap-4">
      <div className="relative h-14 w-14">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 rounded-full border-2 border-transparent border-t-violet-500 border-r-cyan-400"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 2.1, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-2 rounded-full border-2 border-transparent border-b-pink-500 border-l-indigo-400"
        />
        <div className="absolute inset-4 rounded-full bg-gradient-to-tr from-violet-500/30 to-cyan-400/30 blur-sm" />
      </div>
      <p className="text-sm font-medium tracking-wide text-slate-300">{label}</p>
    </div>
  );
}
