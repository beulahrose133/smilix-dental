import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';
import { BrandLogo } from '../ui/BrandLogo';
import { CLINIC_INFO } from '../../data/clinicData';
import { useToast } from '../../context/ToastContext';

export const Footer = () => {
  const [email, setEmail] = useState('');
  const toast = useToast();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.includes('@')) {
      toast.error('Please enter a valid email address.');
      return;
    }
    toast.success('Subscribed to Smilix Dental oral health updates.');
    setEmail('');
  };

  return (
    <footer className="bg-slate-50 text-slate-700 border-t border-slate-200 pt-14 pb-24 sm:pb-10 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-slate-200">
          <div className="space-y-3">
            <BrandLogo />
            <p className="text-sm leading-relaxed text-slate-600">
              Multispeciality dental care at 102 Thalambur Road, Navalur, Chennai. Implants, microscopic root canals, aligners, and pediatric dentistry.
            </p>
            <a
              href={CLINIC_INFO.website}
              target="_blank"
              rel="noreferrer"
              className="inline-block text-xs font-bold text-brand-teal hover:underline"
            >
              smilix.in
            </a>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm font-medium">
              {[
                { label: 'Home', to: '/' },
                { label: 'About Us', to: '/about' },
                { label: 'Treatments', to: '/treatments' },
                { label: 'Doctors', to: '/doctors' },
                { label: 'Book Appointment', to: '/booking' },
                { label: 'Track Booking', to: '/booking?tab=track' },
                { label: 'Contact', to: '/contact' },
              ].map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-slate-700 hover:text-brand-teal transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">
              Navalur Hospital
            </h3>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-brand-teal shrink-0 mt-1" />
                <span>{CLINIC_INFO.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-brand-teal shrink-0" />
                <a href={`tel:${CLINIC_INFO.phoneRaw}`} className="font-semibold text-slate-900 tabular-nums hover:text-brand-teal">
                  {CLINIC_INFO.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-brand-teal shrink-0" />
                <a href={`mailto:${CLINIC_INFO.email}`} className="text-slate-800 hover:text-brand-teal">
                  {CLINIC_INFO.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5 tabular-nums">
                <Clock className="h-4 w-4 text-brand-teal shrink-0 mt-1" />
                <span>
                  {CLINIC_INFO.timings.weekdays}
                  <br />
                  {CLINIC_INFO.timings.sunday}
                </span>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2">
              Patient Updates
            </h3>
            <p className="text-xs text-slate-600">
              Get seasonal dental checkup alerts and care guides from our Navalur clinic.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                className="flex-1 rounded-xl bg-white border border-slate-300 px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-brand-teal"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="rounded-xl bg-brand-teal px-3.5 py-2 text-white hover:bg-brand-tealDark transition"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
              <Link to="/admin" className="font-semibold text-brand-teal hover:underline">
                Admin Dashboard
              </Link>
              <Link to="/design-system" className="text-slate-500 hover:text-brand-teal">
                Design System
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Smilix Dental Multispeciality Hospital, Navalur, Chennai.</p>
          <p>All clinical &amp; appointment services verified.</p>
        </div>
      </div>
    </footer>
  );
};
