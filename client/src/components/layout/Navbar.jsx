import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarCheck2, ChevronDown, Menu, Phone, X } from 'lucide-react';
import { BrandLogo } from '../ui/BrandLogo';
import { Button } from '../ui/Button';
import { CLINIC_INFO } from '../../data/clinicData';

const TREATMENT_LINKS = [
  { title: 'Dental Implants', slug: 'dental-implants', tag: 'Surgical' },
  { title: 'Root Canal (RCT)', slug: 'root-canal-rct', tag: 'Endodontics' },
  { title: 'Teeth Whitening', slug: 'teeth-whitening', tag: 'Cosmetic' },
  { title: 'Braces & Aligners', slug: 'braces-and-aligners', tag: 'Orthodontics' },
  { title: 'Smile Makeover', slug: 'smile-makeover', tag: 'Aesthetic' },
  { title: 'Kids Dentistry', slug: 'kids-dentistry', tag: 'Pediatric' },
  { title: 'Cosmetic Dentistry', slug: 'cosmetic-dentistry', tag: 'Laser Care' },
  { title: 'Tooth Extraction', slug: 'tooth-extraction', tag: 'Oral Surgery' },
];

const NAV_ITEMS = [
  { label: 'About', to: '/about' },
  { label: 'Doctors', to: '/doctors' },
  { label: 'Contact', to: '/contact' },
];

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinkClass = ({ isActive }) =>
    `px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors duration-150 ${
      isActive
        ? 'bg-sky-50 text-brand-tealDark'
        : 'text-slate-700 hover:text-brand-teal hover:bg-slate-50'
    }`;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 no-print ${
          scrolled ? 'glass-nav py-2.5 shadow-sm' : 'bg-white border-b border-slate-200/80 py-3.5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <Link to="/" aria-label="Smilix Dental Home">
            <BrandLogo size={scrolled ? 32 : 36} />
          </Link>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>

            <div
              className="relative"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <Link
                to="/treatments"
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-brand-teal hover:bg-slate-50 transition-colors"
              >
                Treatments
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    megaOpen ? 'rotate-180' : ''
                  }`}
                />
              </Link>

              <AnimatePresence>
                {megaOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16 }}
                    className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[500px]"
                  >
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-xl p-4">
                      <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-slate-100">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                          Clinical Departments
                        </span>
                        <Link
                          to="/treatments"
                          onClick={() => setMegaOpen(false)}
                          className="text-xs font-bold text-brand-teal hover:underline"
                        >
                          View all treatments
                        </Link>
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        {TREATMENT_LINKS.map((t) => (
                          <Link
                            key={t.slug}
                            to={`/treatments/${t.slug}`}
                            onClick={() => setMegaOpen(false)}
                            className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-sky-50 transition"
                          >
                            <span className="text-sm font-semibold text-slate-800">{t.title}</span>
                            <span className="text-[11px] font-medium text-slate-500">{t.tag}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} className={navLinkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={`tel:${CLINIC_INFO.phoneRaw}`}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:text-brand-teal tabular-nums transition"
            >
              <Phone className="h-3.5 w-3.5 text-brand-teal" />
              {CLINIC_INFO.phone}
            </a>

            <Button size="sm" onClick={() => navigate('/booking')} className="hidden sm:inline-flex">
              <CalendarCheck2 className="h-4 w-4" />
              Book Appointment
            </Button>

            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open mobile menu"
              className="lg:hidden h-9 w-9 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-800"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[95] bg-white flex flex-col justify-between p-6 lg:hidden no-print"
          >
            <div className="flex items-center justify-between">
              <BrandLogo />
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close mobile menu"
                className="h-10 w-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="flex flex-col gap-3 my-auto">
              {[
                { label: 'Home', to: '/' },
                { label: 'Treatments', to: '/treatments' },
                { label: 'Doctors', to: '/doctors' },
                { label: 'About Us', to: '/about' },
                { label: 'Book Appointment', to: '/booking' },
                { label: 'Contact', to: '/contact' },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="font-display text-2xl font-bold text-slate-900 hover:text-brand-teal py-1"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="space-y-3 border-t border-slate-200 pt-4">
              <p className="text-xs font-medium text-slate-500">{CLINIC_INFO.shortAddress}</p>
              <Button
                className="w-full"
                size="lg"
                onClick={() => {
                  setMobileOpen(false);
                  navigate('/booking');
                }}
              >
                Book Appointment
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 sm:hidden bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2 flex items-center gap-2.5 no-print">
        <a
          href={`tel:${CLINIC_INFO.phoneRaw}`}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white py-2.5 text-xs font-semibold text-slate-800"
        >
          <Phone className="h-3.5 w-3.5 text-brand-teal" /> Call Clinic
        </a>
        <Button size="sm" onClick={() => navigate('/booking')} className="flex-[1.5] py-2.5">
          Book Appointment
        </Button>
      </div>
    </>
  );
};
