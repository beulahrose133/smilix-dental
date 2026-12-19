import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useReducedMotionSafe } from '../../hooks/useReducedMotionSafe';

export const Preloader = () => {
  const reducedMotion = useReducedMotionSafe();
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !sessionStorage.getItem('smilix_preloaded');
  });

  useEffect(() => {
    if (!visible) return undefined;
    const timeout = setTimeout(() => {
      sessionStorage.setItem('smilix_preloaded', '1');
      setVisible(false);
    }, reducedMotion ? 150 : 850);
    return () => clearTimeout(timeout);
  }, [visible, reducedMotion]);

  if (!visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35 }}
        className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-white no-print"
      >
        <svg viewBox="0 0 80 80" className="w-16 h-16">
          <motion.path
            d="M27 14C19 14 13 21 14 31C15 41 20 53 24 62C26 67 30 67 32 61L37 49C38.5 45.5 41.5 45.5 43 49L48 61C50 67 54 67 56 62C60 53 65 41 66 31C67 21 61 14 53 14C48 14 44.5 17 40 17C35.5 17 32 14 27 14Z"
            fill="none"
            stroke="#0D9488"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.65, ease: 'easeInOut' }}
          />
          <motion.path
            d="M30 35C34 40 46 40 50 35"
            fill="none"
            stroke="#0284C7"
            strokeWidth="3"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.4, delay: 0.25 }}
          />
        </svg>
        <p className="mt-2 font-display text-sm font-bold tracking-widest uppercase text-brand-teal">
          Smilix Dental
        </p>
      </motion.div>
    </AnimatePresence>
  );
};
