import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, CalendarCheck2, Stethoscope, Compass, X } from 'lucide-react';

const QUICK_ROUTES = [
  { label: 'Book an Appointment', to: '/booking', group: 'Actions', icon: CalendarCheck2 },
  { label: 'Track Existing Booking', to: '/booking?tab=track', group: 'Actions', icon: CalendarCheck2 },
  { label: 'Home Page', to: '/', group: 'Pages', icon: Compass },
  { label: 'Treatments Directory', to: '/treatments', group: 'Pages', icon: Compass },
  { label: 'Meet Our MDS Doctors', to: '/doctors', group: 'Pages', icon: Stethoscope },
  { label: 'About Smilix Hospital', to: '/about', group: 'Pages', icon: Compass },
  { label: 'Contact & Directions (Navalur)', to: '/contact', group: 'Pages', icon: Compass },
  { label: 'Design System Showcase', to: '/design-system', group: 'Pages', icon: Compass },
  { label: 'Admin Dashboard', to: '/admin', group: 'Portal', icon: Compass },
  { label: 'Dental Implants', to: '/treatments/dental-implants', group: 'Treatments', icon: Stethoscope },
  { label: 'Root Canal (RCT)', to: '/treatments/root-canal-rct', group: 'Treatments', icon: Stethoscope },
  { label: 'Teeth Whitening', to: '/treatments/teeth-whitening', group: 'Treatments', icon: Stethoscope },
  { label: 'Braces & Aligners', to: '/treatments/braces-and-aligners', group: 'Treatments', icon: Stethoscope },
  { label: 'Smile Makeover', to: '/treatments/smile-makeover', group: 'Treatments', icon: Stethoscope },
  { label: 'Kids Dentistry', to: '/treatments/kids-dentistry', group: 'Treatments', icon: Stethoscope },
  { label: 'Cosmetic Dentistry', to: '/treatments/cosmetic-dentistry', group: 'Treatments', icon: Stethoscope },
  { label: 'Tooth Extraction', to: '/treatments/tooth-extraction', group: 'Treatments', icon: Stethoscope },
];

export const CommandPalette = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else window.dispatchEvent(new CustomEvent('smilix:open-cmd'));
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const filtered = QUICK_ROUTES.filter(
    (item) =>
      item.label.toLowerCase().includes(query.toLowerCase()) ||
      item.group.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (to) => {
    onClose();
    setQuery('');
    navigate(to);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[105] flex items-start justify-center pt-20 px-4 no-print">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            className="relative z-10 w-full max-w-xl rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200">
              <Search className="h-5 w-5 text-brand-teal shrink-0" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to treatments, doctors, booking, or pages..."
                className="w-full bg-transparent text-sm text-brand-navy placeholder:text-slate-400 focus:outline-none"
              />
              <button
                onClick={onClose}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-brand-navy"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filtered.length === 0 ? (
                <p className="py-8 text-center text-sm text-brand-slate">
                  No matching page or treatment found.
                </p>
              ) : (
                filtered.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.to + item.label}
                      onClick={() => handleSelect(item.to)}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-left hover:bg-sky-50 transition group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-xl bg-sky-50 text-brand-teal flex items-center justify-center">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-brand-navy">{item.label}</p>
                          <p className="text-[11px] text-brand-slate">{item.group}</p>
                        </div>
                      </div>
                      <span className="text-xs font-medium text-brand-teal opacity-0 group-hover:opacity-100 transition">
                        Open
                      </span>
                    </button>
                  );
                })
              )}
            </div>
            <div className="px-4 py-2 border-t border-slate-100 bg-slate-50 flex justify-between text-[11px] text-brand-slate">
              <span>Press Esc to close</span>
              <span>Ctrl + K shortcut</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
