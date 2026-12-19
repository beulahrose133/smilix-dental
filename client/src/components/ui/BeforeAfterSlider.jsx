import { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

export const BeforeAfterSlider = ({
  beforeImage = 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=1000&q=80',
  afterImage = 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=1000&q=80',
  beforeLabel = 'Before',
  afterLabel = 'After Smilix',
}) => {
  const [position, setPosition] = useState(50);

  return (
    <div className="relative w-full aspect-[16/10] rounded-3xl overflow-hidden select-none shadow-soft border border-slate-200 bg-slate-100">
      <img
        src={afterImage}
        alt={afterLabel}
        className="absolute inset-0 w-full h-full object-cover"
        loading="lazy"
      />
      <span className="absolute top-4 right-4 z-10 px-3 py-1 rounded-full text-xs font-semibold bg-white/95 text-brand-navy border border-slate-200 shadow-sm">
        {afterLabel}
      </span>

      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeImage}
          alt={beforeLabel}
          className="w-full h-full object-cover filter saturate-75"
          loading="lazy"
        />
        <span className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full text-xs font-semibold bg-slate-900/80 text-white">
          {beforeLabel}
        </span>
      </div>

      <div
        className="absolute inset-y-0 z-20 w-[2px] bg-white pointer-events-none"
        style={{ left: `${position}%` }}
      >
        <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white text-brand-teal shadow-md flex items-center justify-center border border-slate-200">
          <MoveHorizontal className="h-4 w-4" />
        </div>
      </div>

      <input
        type="range"
        min={5}
        max={95}
        value={position}
        aria-label="Drag to compare before and after smile"
        onChange={(e) => setPosition(Number(e.target.value))}
        className="absolute inset-0 z-30 w-full h-full opacity-0 cursor-ew-resize"
      />
    </div>
  );
};
