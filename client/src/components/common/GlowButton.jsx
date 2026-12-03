import { motion } from 'framer-motion';

const VARIANTS = {
  primary:
    'bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 text-white shadow-[0_0_28px_-4px_rgba(99,102,241,0.65)] hover:shadow-[0_0_38px_-2px_rgba(6,182,212,0.75)]',
  secondary:
    'bg-white/[0.06] text-slate-100 border border-white/15 hover:bg-white/[0.12] hover:border-cyan-400/40',
  danger:
    'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-[0_0_24px_-4px_rgba(244,63,94,0.55)]',
  ghost: 'text-slate-300 hover:text-white hover:bg-white/[0.06]',
};

export default function GlowButton({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  loading = false,
  ...props
}) {
  const sizes = {
    sm: 'px-3.5 py-2 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3.5 text-base',
  };

  return (
    <motion.button
      whileHover={disabled || loading ? undefined : { scale: 1.02 }}
      whileTap={disabled || loading ? undefined : { scale: 0.98 }}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant] || VARIANTS.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
      )}
      {children}
    </motion.button>
  );
}
