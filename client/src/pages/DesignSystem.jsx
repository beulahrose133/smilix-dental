import { useState } from 'react';
import { Button } from '../components/ui/Button';
import { CategoryBadge, StatusBadge } from '../components/ui/Badge';
import { BrandLogo } from '../components/ui/BrandLogo';

const SWATCHES = [
  { name: 'Pure White', hex: '#FFFFFF', cls: 'bg-white text-brand-navy border-b border-slate-200' },
  { name: 'Sky Mist', hex: '#F0F9FF', cls: 'bg-[#F0F9FF] text-brand-navy border-b border-sky-100' },
  { name: 'Sky Soft', hex: '#E0F2FE', cls: 'bg-[#E0F2FE] text-brand-navy' },
  { name: 'Clinical Teal', hex: '#0D9488', cls: 'bg-[#0D9488] text-white' },
  { name: 'Deep Navy Ink', hex: '#0F172A', cls: 'bg-[#0F172A] text-white' },
];

export const DesignSystem = () => {
  const [toggle, setToggle] = useState(true);

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="space-y-2.5 max-w-2xl">
          <CategoryBadge>Design Tokens</CategoryBadge>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-brand-navy tracking-tight">
            Smilix Dental Design System
          </h1>
          <p className="text-base text-brand-slate leading-relaxed">
            High-contrast White, Sky Blue, and Clinical Teal palette built for clarity, patient trust, and WCAG AA accessibility.
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-brand-navy">Brand Color Palette</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {SWATCHES.map((s) => (
              <div key={s.name} className="rounded-2xl overflow-hidden border border-slate-200 shadow-soft">
                <div className={`h-24 p-3.5 flex items-end font-mono text-xs font-bold ${s.cls}`}>
                  {s.hex}
                </div>
                <div className="p-3 bg-white text-xs font-bold text-brand-navy">{s.name}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="grid md:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 space-y-5 shadow-soft">
            <h2 className="font-display text-2xl font-bold text-brand-navy">Buttons &amp; Badges</h2>
            <div className="flex flex-wrap gap-3">
              <Button>Book Appointment</Button>
              <Button variant="secondary">Secondary Sky</Button>
              <Button variant="outline">Outline</Button>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <StatusBadge status="Pending" />
              <StatusBadge status="Confirmed" />
              <StatusBadge status="Completed" />
              <StatusBadge status="Cancelled" />
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-8 space-y-5 shadow-soft">
            <BrandLogo />
            <input
              type="text"
              placeholder="Sample patient input..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-brand-navy focus:bg-white focus:outline-none focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/15"
            />
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-brand-navy">SMS Reminder Toggle</span>
              <button
                type="button"
                onClick={() => setToggle((v) => !v)}
                aria-pressed={toggle}
                className={`w-12 h-6 rounded-full transition p-0.5 ${
                  toggle ? 'bg-brand-teal' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    toggle ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
