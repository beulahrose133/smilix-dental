import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Phone, MessageCircle, Plus, X } from 'lucide-react';
import { CLINIC_INFO } from '../../data/clinicData';

export const FloatingActions = () => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="fixed bottom-16 sm:bottom-6 left-4 sm:left-6 z-40 flex flex-col items-start gap-2 no-print">
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-2"
          >
            <a
              href={`tel:${CLINIC_INFO.phoneRaw}`}
              className="inline-flex items-center gap-2 rounded-full bg-white border border-slate-200 px-4 py-2 text-xs font-bold text-slate-800 shadow-md hover:border-brand-teal hover:text-brand-teal transition"
            >
              <Phone className="h-3.5 w-3.5 text-brand-teal" />
              Call Clinic
            </a>
            <a
              href={`https://wa.me/${CLINIC_INFO.whatsappNumber}?text=${encodeURIComponent(
                'Hello Smilix Dental Navalur, I would like to book an appointment.'
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white border border-slate-200 px-4 py-2 text-xs font-bold text-slate-800 shadow-md hover:border-brand-teal hover:text-brand-teal transition"
            >
              <MessageCircle className="h-3.5 w-3.5 text-brand-teal" />
              WhatsApp
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setExpanded((v) => !v)}
        aria-label="Open quick contact options"
        className="h-11 w-11 rounded-full bg-white border border-slate-200 text-brand-teal shadow-md flex items-center justify-center hover:border-brand-teal transition"
      >
        {expanded ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      </button>
    </div>
  );
};
