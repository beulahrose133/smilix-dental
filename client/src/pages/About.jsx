import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Eye, Microscope, ShieldCheck, Target, X } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { CLINIC_INFO, HOSPITAL_EQUIPMENT, TRUST_STATS } from '../data/clinicData';

const MILESTONES = [
  { year: '2014', title: 'Beginnings in Chennai', desc: 'Started with a patient-first family dentistry practice.' },
  { year: '2018', title: 'Navalur Hospital Launch', desc: 'Opened our multispeciality clinic on Thalambur Road near OMR.' },
  { year: '2022', title: 'Smilix Digital Aligner Lab', desc: 'Launched optical 3D scanning and clear aligner planning.' },
  { year: '2026', title: '12,400+ Smiles Restored', desc: 'Serving Navalur, Siruseri, and Sholinganallur families daily.' },
];

const GALLERY_IMAGES = [
  {
    src: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1000&q=80',
    caption: 'Operatory Suite',
  },
  {
    src: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=1000&q=80',
    caption: '3D Consultation Room',
  },
  {
    src: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1000&q=80',
    caption: 'Class-B Sterilization Bay',
  },
  {
    src: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=1000&q=80',
    caption: 'Pediatric Comfort Suite',
  },
];

export const About = () => {
  const [lightbox, setLightbox] = useState(null);
  const navigate = useNavigate();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-14 text-slate-900">
      <section className="grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-4">
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-slate-900 leading-tight">
            About Smilix Dental Multispeciality Hospital
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Founded by {CLINIC_INFO.founder} and directed clinically by {CLINIC_INFO.clinicalDirector}, Smilix Dental delivers ethical, comfortable, and digitally guided dental care in Navalur, Chennai.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button onClick={() => navigate('/booking')}>Book Consultation</Button>
            <Button variant="outline" onClick={() => navigate('/doctors')}>
              Meet Specialists
            </Button>
          </div>
        </div>

        <div className="lg:col-span-6 grid grid-cols-2 divide-x divide-y divide-slate-200 border border-slate-200 rounded-3xl bg-white overflow-hidden shadow-sm">
          {TRUST_STATS.map((s) => (
            <div key={s.label} className="p-6 text-center">
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-brand-teal tabular-nums">
                <AnimatedCounter value={s.value} suffix={s.suffix} />
              </p>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-1">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid md:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-sky-50/70 border border-sky-200 p-8 space-y-3">
          <Target className="h-5 w-5 text-brand-teal" />
          <h2 className="font-display text-2xl font-bold">Our Mission</h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            To provide ethical, minimally invasive multispeciality dental care along Chennai’s OMR corridor with gentle communication, digital precision, and transparent estimates.
          </p>
        </div>

        <div className="rounded-3xl bg-teal-50/70 border border-teal-200 p-8 space-y-3">
          <Eye className="h-5 w-5 text-brand-teal" />
          <h2 className="font-display text-2xl font-bold">Our Vision</h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            To be Navalur’s most trusted neighborhood dental hospital where children enjoy checkups and adults preserve lifelong oral health without fear.
          </p>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="font-display text-3xl font-extrabold">Hospital Milestones</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {MILESTONES.map((m) => (
            <div key={m.year} className="rounded-2xl border border-slate-200 bg-white p-6">
              <span className="font-display text-2xl font-extrabold text-brand-teal tabular-nums">
                {m.year}
              </span>
              <h3 className="font-display text-lg font-bold mt-2">{m.title}</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="font-display text-3xl font-extrabold">Facilities &amp; Technology</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {HOSPITAL_EQUIPMENT.map((eq) => (
            <div key={eq.title} className="rounded-2xl bg-slate-50 border border-slate-200 p-6 space-y-2">
              <Microscope className="h-5 w-5 text-brand-teal" />
              <h3 className="font-display text-base font-bold">{eq.title}</h3>
              <p className="text-xs font-semibold text-brand-teal">{eq.subtitle}</p>
              <p className="text-xs text-slate-600 leading-relaxed">{eq.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="font-display text-3xl font-extrabold">Inside Our Navalur Clinic</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {GALLERY_IMAGES.map((img) => (
            <button
              key={img.caption}
              type="button"
              onClick={() => setLightbox(img)}
              className="group relative rounded-2xl overflow-hidden aspect-[4/3] w-full border border-slate-200"
            >
              <img
                src={img.src}
                alt={img.caption}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-slate-900/75 to-transparent text-left">
                <p className="text-xs font-semibold text-white">{img.caption}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-sky-50/50 p-8 grid sm:grid-cols-3 gap-6">
        {[
          { icon: ShieldCheck, title: 'Class-B Sterility', desc: 'Sealed sterile pouches opened fresh for every guest.' },
          { icon: Check, title: 'Clear Estimates', desc: 'Written treatment plans and digital visuals before you decide.' },
          { icon: Microscope, title: 'MDS Specialists', desc: 'Dedicated implantologists, orthodontists, and pediatricians.' },
        ].map((v) => {
          const Icon = v.icon;
          return (
            <div key={v.title} className="space-y-2">
              <Icon className="h-5 w-5 text-brand-teal" />
              <h3 className="font-display text-lg font-bold">{v.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{v.desc}</p>
            </div>
          );
        })}
      </section>

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-[95] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="relative max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setLightbox(null)}
              aria-label="Close lightbox"
              className="absolute -top-10 right-0 text-white"
            >
              <X className="h-6 w-6" />
            </button>
            <img
              src={lightbox.src}
              alt={lightbox.caption}
              className="w-full rounded-3xl max-h-[80vh] object-cover"
            />
            <p className="mt-3 text-center font-display font-bold text-white">
              {lightbox.caption}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
