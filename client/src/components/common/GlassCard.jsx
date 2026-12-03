import { motion } from 'framer-motion';

export default function GlassCard({
  children,
  className = '',
  gradientBorder = false,
  hover = true,
  ...props
}) {
  return (
    <motion.div
      whileHover={hover ? { y: -4, transition: { duration: 0.22 } } : undefined}
      className={`${gradientBorder ? 'animated-gradient-border' : 'glass-panel rounded-2xl'} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}
