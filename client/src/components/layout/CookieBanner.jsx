import { useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';

export const CookieBanner = () => {
  const [visible, setVisible] = useState(() => !localStorage.getItem('smilix_consent'));

  if (!visible) return null;

  const accept = () => {
    localStorage.setItem('smilix_consent', 'accepted');
    setVisible(false);
  };

  return (
    <div className="fixed bottom-20 sm:bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 p-3.5 shadow-xl flex items-center justify-between gap-3 no-print">
      <div className="flex items-center gap-2.5 text-xs text-brand-slate">
        <ShieldCheck className="h-5 w-5 text-brand-teal shrink-0" />
        <span>We use essential browser storage to save your appointment booking progress.</span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={accept}
          className="rounded-xl bg-brand-teal text-white px-3 py-1.5 text-xs font-semibold hover:bg-brand-tealDark transition"
        >
          Got it
        </button>
        <button
          onClick={accept}
          aria-label="Close privacy banner"
          className="text-slate-400 hover:text-brand-navy"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
