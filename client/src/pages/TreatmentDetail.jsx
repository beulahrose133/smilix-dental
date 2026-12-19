import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarCheck2, Check, Clock, HeartPulse, ShieldCheck } from 'lucide-react';
import { treatmentService } from '../services/treatmentService';
import { CategoryBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { BeforeAfterSlider } from '../components/ui/BeforeAfterSlider';

export const TreatmentDetail = () => {
  const { slug } = useParams();
  const [treatment, setTreatment] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([treatmentService.getBySlug(slug), treatmentService.getAll()])
      .then(([res, allRes]) => {
        if (!active) return;
        setTreatment(res.data);
        setRelated((allRes.data || []).filter((t) => t.slug !== slug).slice(0, 3));
      })
      .catch(() => {
        if (active) setTreatment(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-6">
        <Skeleton className="h-80 w-full rounded-3xl" />
        <Skeleton className="h-44 w-full rounded-3xl" />
      </div>
    );
  }

  if (!treatment) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold">Treatment not found</h1>
        <Button onClick={() => navigate('/treatments')}>Back to Treatments</Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 text-slate-900">
      <Link
        to="/treatments"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-teal hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Treatments
      </Link>

      <div className="grid lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-8 space-y-8">
          <div className="rounded-3xl overflow-hidden shadow-soft border border-slate-200">
            <img
              src={treatment.image}
              alt={treatment.title}
              className="w-full h-72 sm:h-96 object-cover"
            />
          </div>

          <div className="space-y-3">
            <CategoryBadge>{treatment.category}</CategoryBadge>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
              {treatment.title}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">{treatment.description}</p>
          </div>

          <div className="grid sm:grid-cols-3 gap-4 border-y border-slate-200 py-5">
            <div>
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase text-brand-teal">
                <Clock className="h-4 w-4" /> Duration
              </span>
              <p className="mt-1 font-display font-bold text-base tabular-nums">
                {treatment.duration}
              </p>
            </div>
            <div>
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase text-brand-teal">
                <HeartPulse className="h-4 w-4" /> Recovery
              </span>
              <p className="mt-1 font-display font-bold text-base">{treatment.recoveryTime}</p>
            </div>
            <div>
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase text-brand-teal">
                <ShieldCheck className="h-4 w-4" /> Comfort
              </span>
              <p className="mt-1 font-display font-bold text-base">Local Anesthesia / Gentle</p>
            </div>
          </div>

          {treatment.benefits?.length > 0 && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold">Key Benefits</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {treatment.benefits.map((b) => (
                  <div
                    key={b}
                    className="flex items-start gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm font-medium"
                  >
                    <Check className="h-4 w-4 text-brand-teal shrink-0 mt-1" />
                    <span>{b}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {treatment.procedureSteps?.length > 0 && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold">Procedure Steps</h2>
              <div className="divide-y divide-slate-200 border-y border-slate-200">
                {treatment.procedureSteps.map((step, idx) => (
                  <div key={step.title} className="py-4 flex gap-4">
                    <span className="font-display text-lg font-extrabold text-brand-teal tabular-nums shrink-0">
                      {idx + 1}.
                    </span>
                    <div>
                      <h3 className="font-display font-bold text-base">{step.title}</h3>
                      <p className="text-sm text-slate-600 mt-0.5">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {treatment.beforeImage && treatment.afterImage && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold">Clinical Result Comparison</h2>
              <BeforeAfterSlider
                beforeImage={treatment.beforeImage}
                afterImage={treatment.afterImage}
              />
            </div>
          )}

          {treatment.faqs?.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-display text-2xl font-bold">Common Questions</h2>
              {treatment.faqs.map((f) => (
                <div key={f.question} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <h3 className="font-display font-bold text-base">{f.question}</h3>
                  <p className="mt-1.5 text-sm text-slate-600">{f.answer}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="rounded-3xl bg-sky-50/70 border border-sky-200 p-7 shadow-soft space-y-4">
            <h2 className="font-display text-2xl font-extrabold">Book {treatment.title}</h2>
            <p className="text-xs text-slate-600 tabular-nums">
              Estimated Cost: <strong className="text-slate-900">{treatment.priceRange}</strong>
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              Includes specialist consultation, digital assessment, and an upfront written treatment plan.
            </p>
            <Button
              size="lg"
              className="w-full"
              onClick={() => navigate(`/booking?treatment=${treatment.slug}`)}
            >
              <CalendarCheck2 className="h-4 w-4" /> Book Appointment
            </Button>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="pt-8 border-t border-slate-200">
          <h2 className="font-display text-2xl font-bold mb-5">Related Treatments</h2>
          <div className="grid md:grid-cols-3 gap-5">
            {related.map((r) => (
              <Link
                key={r._id}
                to={`/treatments/${r.slug}`}
                className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-brand-teal transition"
              >
                <span className="text-xs font-bold text-brand-teal">{r.category}</span>
                <h3 className="font-display text-lg font-bold mt-1">{r.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
