import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarCheck2, Clock, Languages, Star, X } from 'lucide-react';
import { doctorService } from '../services/doctorService';
import { Button } from '../components/ui/Button';
import { CardGridSkeleton } from '../components/ui/Skeleton';

export const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [activeDoctor, setActiveDoctor] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    doctorService
      .getAll()
      .then((res) => setDoctors(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  const specializations = useMemo(() => {
    const set = new Set(['All']);
    doctors.forEach((d) => (d.specialization || []).forEach((s) => set.add(s)));
    return Array.from(set).slice(0, 7);
  }, [doctors]);

  const filtered = useMemo(() => {
    if (filter === 'All') return doctors;
    return doctors.filter((d) => d.specialization?.includes(filter));
  }, [doctors, filter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8 text-slate-900">
      <div className="max-w-2xl space-y-2">
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-slate-900">
          Our Dental Specialists
        </h1>
        <p className="text-base text-slate-600">
          Led by Clinical Director Dr. Nivedha Pravin, our MDS consultants provide specialized care under one roof in Navalur.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 pb-4 border-b border-slate-200">
        {specializations.map((spec) => (
          <button
            key={spec}
            onClick={() => setFilter(spec)}
            className={`relative px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              filter === spec ? 'text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {filter === spec && (
              <motion.span
                layoutId="doctorSpecTab"
                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                className="absolute inset-0 rounded-xl bg-brand-teal"
              />
            )}
            <span className="relative z-10">{spec}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <CardGridSkeleton count={6} />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((doc) => (
            <div
              key={doc._id}
              onClick={() => setActiveDoctor(doc)}
              className="cursor-pointer group rounded-3xl bg-white border border-slate-200 p-3 shadow-sm hover:shadow-card transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="relative h-64 overflow-hidden rounded-2xl">
                  <img
                    src={doc.image}
                    alt={doc.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-slate-900 shadow tabular-nums">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {doc.rating}
                  </div>
                </div>
                <div className="p-3 pt-4 space-y-2">
                  <p className="text-xs font-bold text-brand-teal uppercase tracking-wide">
                    {doc.specialization[0]}
                  </p>
                  <h2 className="font-display text-xl font-bold text-slate-900">{doc.name}</h2>
                  <p className="text-xs font-medium text-slate-600">{doc.qualification}</p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {doc.experience}+ Years · {doc.availability?.days?.join(', ')}
                  </p>
                </div>
              </div>

              <div className="px-3 pb-2 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveDoctor(doc);
                  }}
                  className="text-xs font-bold text-slate-600 hover:text-brand-teal"
                >
                  View Profile
                </button>
                <Button
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/booking?doctor=${doc._id}`);
                  }}
                >
                  <CalendarCheck2 className="h-3.5 w-3.5" /> Book Appointment
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Profile Drawer */}
      <AnimatePresence>
        {activeDoctor && (
          <div className="fixed inset-0 z-[90] flex items-center justify-end no-print">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveDoctor(null)}
              className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-md h-full bg-white p-6 sm:p-8 overflow-y-auto shadow-2xl flex flex-col justify-between border-l border-slate-200"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-teal">
                    Doctor Profile
                  </span>
                  <button
                    onClick={() => setActiveDoctor(null)}
                    aria-label="Close drawer"
                    className="p-2 rounded-xl border border-slate-200 text-slate-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-4">
                  <img
                    src={activeDoctor.image}
                    alt={activeDoctor.name}
                    className="h-20 w-20 rounded-2xl object-cover object-top border border-slate-200"
                  />
                  <div>
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      {activeDoctor.name}
                    </h2>
                    <p className="text-xs font-semibold text-brand-teal">
                      {activeDoctor.qualification}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 tabular-nums">
                      {activeDoctor.experience}+ Years Experience
                    </p>
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">{activeDoctor.bio}</p>

                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <Clock className="h-4 w-4 text-brand-teal" /> Consultation Schedule
                  </div>
                  <p className="text-slate-600">
                    Days: {activeDoctor.availability?.days?.join(', ')}
                  </p>
                  <p className="text-slate-600 tabular-nums">
                    Timings: {activeDoctor.availability?.timings}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <Languages className="h-4 w-4 text-brand-teal" />
                  <span>
                    Languages: {(activeDoctor.languages || ['English', 'Tamil']).join(', ')}
                  </span>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-200">
                <Button
                  size="lg"
                  className="w-full"
                  onClick={() => {
                    const id = activeDoctor._id;
                    setActiveDoctor(null);
                    navigate(`/booking?doctor=${id}`);
                  }}
                >
                  Book with {activeDoctor.name}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
