import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarCheck2,
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  Stethoscope,
} from 'lucide-react';
import { treatmentService } from '../services/treatmentService';
import { doctorService } from '../services/doctorService';
import {
  CLINIC_INFO,
  HOME_FAQS,
  TESTIMONIALS,
  TRUST_STATS,
  getClinicOpenStatus,
} from '../data/clinicData';
import { Button } from '../components/ui/Button';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { BeforeAfterSlider } from '../components/ui/BeforeAfterSlider';
import { CategoryBadge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { SmileQuizModal } from '../components/home/SmileQuizModal';
import { useReducedMotionSafe } from '../hooks/useReducedMotionSafe';

const TRUST_MARQUEE = [
  'ISO 9001:2015 Dental Standards',
  '7-Step Autoclave Sterilization',
  '3D CBCT & Optical Scan Lab',
  'Smilix Clear Aligners Studio',
  'Single-Sitting Root Canal Care',
  'Open Daily Until 9 PM',
];

export const Home = () => {
  const [treatments, setTreatments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [quizOpen, setQuizOpen] = useState(false);

  const [quickTreatment, setQuickTreatment] = useState('');
  const [quickDate, setQuickDate] = useState('');
  const navigate = useNavigate();
  const reducedMotion = useReducedMotionSafe();

  const clinicStatus = getClinicOpenStatus();

  useEffect(() => {
    let active = true;
    Promise.all([treatmentService.getAll({ featured: true }), doctorService.getAll()])
      .then(([tRes, dRes]) => {
        if (!active) return;
        setTreatments((tRes.data || []).slice(0, 6));
        setDoctors(dRes.data || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) return undefined;
    const timer = window.setInterval(() => {
      setQuoteIndex((i) => (i + 1) % TESTIMONIALS.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const handleQuickBook = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (quickTreatment) params.set('treatment', quickTreatment);
    if (quickDate) params.set('date', quickDate);
    navigate(`/booking?${params.toString()}`);
  };

  const activeQuote = TESTIMONIALS[quoteIndex];

  return (
    <div className="bg-white text-slate-900">
      <SmileQuizModal isOpen={quizOpen} onClose={() => setQuizOpen(false)} />

      {/* 1. CLEAN HERO SECTION — WHITE + SKY BLUE + TEAL */}
      <section className="bg-gradient-to-b from-sky-50/70 to-white pt-10 pb-14 lg:pt-14 lg:pb-18 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-teal tabular-nums">
              Navalur, Chennai · {clinicStatus.label}
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.3rem] font-extrabold text-slate-900 leading-[1.08]">
              Precision Dental Care for Every Stage of Your Smile.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
              Multispeciality care at 102 Thalambur Road—guided dental implants, single-sitting root canals, Smilix Clear Aligners, and pediatric dentistry led by Dr. Nivedha Pravin.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Button size="lg" onClick={() => navigate('/booking')}>
                <CalendarCheck2 className="h-4 w-4" />
                Book Appointment
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate('/treatments')}>
                Explore Treatments
              </Button>
              <button
                onClick={() => setQuizOpen(true)}
                className="text-sm font-semibold text-brand-teal hover:underline px-2 py-2"
              >
                Treatment Finder Quiz
              </button>
            </div>

            {/* Quick Slot Availability Bar */}
            <form
              onSubmit={handleQuickBook}
              className="mt-2 rounded-2xl bg-white border border-slate-200 shadow-soft p-2 grid grid-cols-1 sm:grid-cols-3 gap-2 max-w-xl"
            >
              <select
                value={quickTreatment}
                onChange={(e) => setQuickTreatment(e.target.value)}
                aria-label="Choose treatment"
                className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:border-brand-teal"
              >
                <option value="">Select Treatment</option>
                {treatments.map((t) => (
                  <option key={t._id} value={t.slug}>
                    {t.title}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={quickDate}
                min={new Date().toISOString().slice(0, 10)}
                onChange={(e) => setQuickDate(e.target.value)}
                aria-label="Preferred date"
                className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-800 tabular-nums focus:outline-none focus:border-brand-teal"
              />
              <Button type="submit" size="sm" className="py-2.5">
                Check Availability
              </Button>
            </form>
          </div>

          <div className="lg:col-span-6 relative">
            <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-card bg-slate-100">
              <img
                src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=85"
                alt="Smilix Dental Multispeciality Hospital Navalur clinic"
                className="w-full h-[320px] sm:h-[420px] object-cover"
              />
            </div>

            <div className="hidden sm:flex absolute -bottom-4 left-6 rounded-2xl bg-white border border-slate-200 px-4 py-3 shadow-soft items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-sky-50 text-brand-teal flex items-center justify-center">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900 tabular-nums">Open Mon – Sun till 9 PM</p>
                <p className="text-[11px] text-slate-500">Opposite Post Office, Thalambur Rd</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE TRUST STRIP */}
      <div className="border-b border-slate-200 bg-slate-50 py-3 overflow-hidden">
        <div className="flex w-max animate-marquee gap-10 items-center">
          {[...TRUST_MARQUEE, ...TRUST_MARQUEE].map((item, i) => (
            <span
              key={`${item}-${i}`}
              className="text-xs font-semibold uppercase tracking-wider text-slate-600 whitespace-nowrap"
            >
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* 2. TRUST STATS */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 border border-slate-200 rounded-2xl bg-white shadow-sm">
          {TRUST_STATS.map((stat) => (
            <div key={stat.label} className="p-6 text-center">
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-brand-teal tabular-nums">
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
              </p>
              <p className="mt-1 text-xs sm:text-sm font-medium text-slate-600">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. ABOUT SMILIX DENTAL */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <img
              src="https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=800&q=80"
              alt="Doctor consulting patient at Smilix Dental"
              loading="lazy"
              className="rounded-2xl h-64 sm:h-72 w-full object-cover shadow-soft border border-slate-200"
            />
            <img
              src="https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=800&q=80"
              alt="Healthy dental care results"
              loading="lazy"
              className="rounded-2xl h-64 sm:h-72 w-full object-cover shadow-soft border border-slate-200 mt-6"
            />
          </div>

          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
              Trusted Multispeciality Dental Hospital in Navalur
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Founded by Mr. Pravin Palaniyappan and led clinically by Dr. Nivedha Pravin, Smilix Dental unites 8 MDS specialists, 3D digital diagnostics, and transparent pricing under one roof near OMR.
            </p>
            <ul className="grid sm:grid-cols-2 gap-3 text-sm font-semibold text-slate-800 pt-1">
              {[
                'Zero-wait online appointments',
                '3D CBCT & intraoral scanning',
                'Dedicated pediatric dental room',
                'Open daily 9 AM to 9 PM',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-brand-teal shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <Button variant="outline" onClick={() => navigate('/about')}>
                About Smilix Hospital
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FEATURED TREATMENTS */}
      <section className="py-16 bg-sky-50/50 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
                Featured Dental Treatments
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Specialized surgical, orthodontic, cosmetic, and pediatric care.
              </p>
            </div>
            <Link to="/treatments" className="text-sm font-bold text-brand-teal hover:underline">
              View all 8 treatments
            </Link>
          </div>

          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-72 rounded-3xl" />
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {treatments.map((t) => (
                <article
                  key={t._id}
                  className="group rounded-3xl bg-white border border-slate-200 p-3 shadow-sm hover:shadow-card hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    {/* Inner radius (16px) = outer (24px) - padding (12px) */}
                    <div className="h-44 overflow-hidden rounded-2xl">
                      <img
                        src={t.image}
                        alt={t.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-3 pt-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <CategoryBadge>{t.category}</CategoryBadge>
                        <span className="text-xs font-medium text-slate-500 tabular-nums">
                          {t.duration}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-slate-900">{t.title}</h3>
                      <p className="text-sm text-slate-600 line-clamp-2">{t.shortDescription}</p>
                    </div>
                  </div>
                  <div className="px-3 pb-2 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <Link
                      to={`/treatments/${t.slug}`}
                      className="text-sm font-bold text-brand-teal hover:underline"
                    >
                      View details
                    </Link>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => navigate(`/booking?treatment=${t.slug}`)}
                    >
                      Book
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. BEFORE / AFTER SMILE SLIDER */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
              See the Difference of Digital Smile Design
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Preview porcelain veneers, laser teeth whitening, and Smilix Clear Aligner improvements crafted around your natural smile proportions.
            </p>
            <div className="pt-1">
              <Button variant="outline" onClick={() => navigate('/treatments/smile-makeover')}>
                Explore Smile Makeovers
              </Button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <BeforeAfterSlider />
          </div>
        </div>
      </section>

      {/* 6. DOCTORS INTRODUCTION */}
      <section className="py-16 bg-slate-50 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
                Meet Our Dental Specialists
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Experienced MDS consultants across implants, endodontics, orthodontics, and kids care.
              </p>
            </div>
            <Link to="/doctors" className="text-sm font-bold text-brand-teal hover:underline">
              View all doctors
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.slice(0, 3).map((doc) => (
              <div
                key={doc._id}
                className="group rounded-3xl bg-white border border-slate-200 p-3 shadow-sm hover:shadow-card transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-60 overflow-hidden rounded-2xl">
                    <img
                      src={doc.image}
                      alt={doc.name}
                      loading="lazy"
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-slate-900 shadow tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span>{doc.rating}</span>
                    </div>
                  </div>
                  <div className="p-3 pt-4">
                    <h3 className="font-display text-lg font-bold text-slate-900">{doc.name}</h3>
                    <p className="text-xs font-semibold text-brand-teal mt-0.5">
                      {doc.qualification}
                    </p>
                    <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
                      {doc.experience}+ Years Experience · {doc.specialization.slice(0, 2).join(', ')}
                    </p>
                  </div>
                </div>
                <div className="px-3 pb-2 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <Button size="sm" onClick={() => navigate(`/booking?doctor=${doc._id}`)}>
                    <Stethoscope className="h-3.5 w-3.5" /> Book Visit
                  </Button>
                  <Link to="/doctors" className="text-xs font-semibold text-slate-600 hover:text-brand-teal">
                    Profile
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. CLINIC TIMINGS, EMERGENCY CONTACT, TESTIMONIALS & FAQ */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-7 shadow-soft space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-teal">
                Clinic Hours &amp; Emergency
              </span>
              <span className="text-xs font-semibold text-brand-tealDark bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-full">
                {clinicStatus.label}
              </span>
            </div>
            <h2 className="font-display text-2xl font-extrabold text-slate-900">
              Navalur Clinic &amp; Urgent Care
            </h2>
            <div className="space-y-3 text-sm text-slate-600 pt-2 border-t border-slate-100 tabular-nums">
              <div className="flex items-start gap-3">
                <Clock className="h-4 w-4 text-brand-teal mt-1 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-900">{CLINIC_INFO.timings.weekdays}</p>
                  <p>{CLINIC_INFO.timings.sunday}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-brand-teal mt-1 shrink-0" />
                <p>{CLINIC_INFO.address}</p>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-brand-teal shrink-0" />
                <a href={`tel:${CLINIC_INFO.phoneRaw}`} className="font-bold text-brand-teal">
                  Emergency &amp; Desk: {CLINIC_INFO.phone}
                </a>
              </div>
            </div>
            <Button className="w-full" onClick={() => navigate('/booking')}>
              Book Appointment
            </Button>
          </div>

          <div className="rounded-3xl bg-sky-50/70 border border-sky-200/80 p-6 sm:p-7">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-teal mb-3">
              Patient Testimonials
            </p>
            <div className="min-h-[120px]">
              <AnimatePresence mode="wait">
                <motion.blockquote
                  key={activeQuote.id}
                  initial={reducedMotion ? undefined : { opacity: 0 }}
                  animate={reducedMotion ? undefined : { opacity: 1 }}
                  exit={reducedMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-3"
                >
                  <p className="text-sm text-slate-800 leading-relaxed font-medium -indent-2 pl-2">
                    “{activeQuote.quote}”
                  </p>
                  <footer className="text-xs font-bold text-brand-tealDark pl-2">
                    {activeQuote.displayName} · {activeQuote.treatment}
                  </footer>
                </motion.blockquote>
              </AnimatePresence>
            </div>
            <div className="mt-3 pl-2 flex gap-1.5">
              {TESTIMONIALS.map((t, i) => (
                <button
                  key={t.id}
                  onClick={() => setQuoteIndex(i)}
                  aria-label={`View testimonial ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === quoteIndex ? 'w-6 bg-brand-teal' : 'w-2 bg-sky-200'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-3xl font-extrabold text-slate-900">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {HOME_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.question}>
                  <button
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full py-4 text-left flex items-center justify-between gap-4 font-display font-bold text-sm sm:text-base text-slate-900"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-brand-teal shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                      >
                        <p className="pb-4 text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. CTA BANNER */}
      <section className="pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="rounded-3xl bg-gradient-to-r from-brand-teal to-sky-700 text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-soft">
          <div className="max-w-xl space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
              Schedule Your Dental Visit Today
            </h2>
            <p className="text-sky-50 text-sm sm:text-base">
              Book online in under a minute and receive an instant booking reference for our Navalur hospital.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              onClick={() => navigate('/booking')}
              className="rounded-xl bg-white text-brand-tealDark px-6 py-3 text-sm font-bold hover:bg-sky-50 transition"
            >
              Book Appointment
            </button>
            <button
              onClick={() => navigate('/contact')}
              className="rounded-xl border border-white/40 text-white px-6 py-3 text-sm font-bold hover:bg-white/10 transition"
            >
              Contact Clinic
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
