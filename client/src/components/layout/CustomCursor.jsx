import { useEffect, useState } from 'react';
import { useReducedMotionSafe } from '../../hooks/useReducedMotionSafe';

export const CustomCursor = () => {
  const reducedMotion = useReducedMotionSafe();
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [hovering, setHovering] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return undefined;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return undefined;

    setEnabled(true);
    const onMove = (e) => setPos({ x: e.clientX, y: e.clientY });
    const onOver = (e) => {
      const target = e.target.closest('a, button, [role="button"], input, select');
      setHovering(Boolean(target));
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseover', onOver, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseover', onOver);
    };
  }, [reducedMotion]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[110] hidden lg:block no-print"
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%) scale(${
          hovering ? 1.55 : 1
        })`,
        transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div
        className={`h-7 w-7 rounded-full border transition-colors duration-300 ${
          hovering
            ? 'border-brand-champagne bg-brand-champagne/15'
            : 'border-brand-teal/35 bg-transparent'
        }`}
      />
    </div>
  );
};
