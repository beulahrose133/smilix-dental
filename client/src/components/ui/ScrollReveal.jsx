import { motion } from 'framer-motion';
import { useReducedMotionSafe } from '../../hooks/useReducedMotionSafe';

export const SILK_EASE = [0.22, 1, 0.36, 1];

export const ScrollReveal = ({ children, className = '' }) => (
  <div className={className}>{children}</div>
);

export const StaggerItem = ({ children, className = '' }) => (
  <div className={className}>{children}</div>
);

export const ImageReveal = ({ children, className = '' }) => (
  <div className={className}>{children}</div>
);

export const WordReveal = ({ text, className = '' }) => {
  const reducedMotion = useReducedMotionSafe();
  if (reducedMotion) return <span className={className}>{text}</span>;

  return (
    <motion.span
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: SILK_EASE }}
      className={className}
    >
      {text}
    </motion.span>
  );
};
