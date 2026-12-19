import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { useReducedMotionSafe } from '../../hooks/useReducedMotionSafe';

const VARIANTS = {
  primary: 'bg-brand-teal text-white hover:bg-brand-tealDark shadow-sm',
  secondary: 'bg-sky-50 text-slate-900 border border-sky-200 hover:bg-sky-100',
  outline: 'border border-slate-300 bg-white text-slate-900 hover:border-brand-teal hover:text-brand-teal',
  ghost: 'text-slate-700 hover:bg-slate-100',
  danger: 'bg-rose-600 text-white hover:bg-rose-700',
};

const SIZES = {
  sm: 'px-4 py-2 text-xs rounded-xl',
  md: 'px-5 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-3 text-sm sm:text-base rounded-xl',
};

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  onClick,
  type = 'button',
  ...props
}) => {
  const reducedMotion = useReducedMotionSafe();

  return (
    <motion.button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      whileTap={reducedMotion ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.15 }}
      className={`inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap transition-colors duration-150 disabled:opacity-55 disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </motion.button>
  );
};
