import { useState } from 'react';
import { useReducedMotionSafe } from '../../hooks/useReducedMotionSafe';

export const TiltCard = ({ children, className = '', maxTilt = 4 }) => {
  const [transform, setTransform] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg)');
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const reducedMotion = useReducedMotionSafe();

  const onMouseMove = (e) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * (maxTilt * 2);
    const rotateX = (0.5 - py) * (maxTilt * 2);
    setTransform(
      `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`
    );
    setGlare({ x: px * 100, y: py * 100, opacity: 0.14 });
  };

  const onMouseLeave = () => {
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg)');
    setGlare((g) => ({ ...g, opacity: 0 }));
  };

  return (
    <div
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={{ transform, transition: 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)' }}
      className={`relative overflow-hidden ${className}`}
    >
      {!reducedMotion && (
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            opacity: glare.opacity,
            background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(198,167,105,0.35), transparent 65%)`,
          }}
        />
      )}
      {children}
    </div>
  );
};
