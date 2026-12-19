import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, GitCompare, Search, X } from 'lucide-react';
import { treatmentService } from '../services/treatmentService';
import { CategoryBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { CardGridSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { SmileQuizModal } from '../components/home/SmileQuizModal';

const CATEGORIES = ['All', 'Cosmetic', 'Surgical', 'Kids', 'Orthodontics', 'General'];

export const Treatments = () => {
  const [treatments, setTreatments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [compareIds, setCompareIds] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    treatmentService
      .getAll()
      .then((res) => setTreatments(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return treatments.filter((t) => {
      const catMatch = category === 'All' || t.category === category;
      const q = search.trim().toLowerCase();
      const textMatch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.shortDescription.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [treatments, category, search]);

  const toggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const comparedItems = treatments.filter((t) => compareIds.includes(t._id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8 text-slate-900">
      <SmileQuizModal isOpen={quizOpen} onClose={() => setQuizOpen(false)} />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-slate-900">
            Dental Treatments &amp; Services
          </h1>
          <p className="text-base text-slate-600">
            Explore all 8 multispeciality departments at Smilix Dental Navalur, each led by dedicated MDS specialists.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setQuizOpen(true)}>
            Treatment Finder Quiz
          </Button>
          {compareIds.length >= 2 && (
            <Button onClick={() => setCompareOpen((v) => !v)}>
              <GitCompare className="h-4 w-4" /> Compare ({compareIds.length})
            </Button>
          )}
        </div>
      </div>

      {/* Filters with sliding pill tab */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`relative px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                category === cat ? 'text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {category === cat && (
                <motion.span
                  layoutId="treatmentCategoryTab"
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-brand-teal"
                />
              )}
              <span className="relative z-10">{cat}</span>
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search treatments..."
            className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-brand-teal"
          />
        </div>
      </div>

      {compareOpen && comparedItems.length >= 2 && (
        <div className="rounded-3xl border border-sky-200 bg-sky-50/50 p-6 overflow-x-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-bold">Side-by-Side Comparison</h2>
            <button onClick={() => setCompareOpen(false)} className="text-slate-500">
              <X className="h-5 w-5" />
            </button>
          </div>
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="py-2 pr-4 text-xs text-slate-500 uppercase">Detail</th>
                {comparedItems.map((item) => (
                  <th key={item._id} className="py-2 px-3 font-display font-bold">
                    {item.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              <tr>
                <td className="py-3 pr-4 text-slate-500">Category</td>
                {comparedItems.map((item) => (
                  <td key={item._id} className="py-3 px-3">{item.category}</td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-slate-500">Duration</td>
                {comparedItems.map((item) => (
                  <td key={item._id} className="py-3 px-3 tabular-nums">{item.duration}</td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-slate-500">Recovery</td>
                {comparedItems.map((item) => (
                  <td key={item._id} className="py-3 px-3">{item.recoveryTime}</td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-slate-500">Estimated Cost</td>
                {comparedItems.map((item) => (
                  <td key={item._id} className="py-3 px-3 font-bold text-brand-teal tabular-nums">
                    {item.priceRange}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {loading ? (
        <CardGridSkeleton count={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching treatments"
          description="Try clearing your search or selecting 'All' categories."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setCategory('All');
                setSearch('');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((t) => {
            const isCompared = compareIds.includes(t._id);
            return (
              <article
                key={t._id}
                className="group rounded-3xl bg-white border border-slate-200 p-3 shadow-sm hover:shadow-card transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-48 overflow-hidden rounded-2xl">
                    <img
                      src={t.image}
                      alt={t.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <button
                      onClick={() => toggleCompare(t._id)}
                      className={`absolute top-3 right-3 px-3 py-1 rounded-lg text-[11px] font-semibold transition ${
                        isCompared
                          ? 'bg-brand-teal text-white'
                          : 'bg-white/95 text-slate-800 border border-slate-200'
                      }`}
                    >
                      {isCompared ? 'Selected' : 'Compare'}
                    </button>
                  </div>
                  <div className="p-3 pt-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <CategoryBadge>{t.category}</CategoryBadge>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500 tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-brand-teal" /> {t.duration}
                      </span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-slate-900">{t.title}</h2>
                    <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                      {t.shortDescription}
                    </p>
                  </div>
                </div>

                <div className="px-3 pb-2 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <Link
                    to={`/treatments/${t.slug}`}
                    className="text-sm font-bold text-brand-teal hover:underline"
                  >
                    View details
                  </Link>
                  <Button size="sm" onClick={() => navigate(`/booking?treatment=${t.slug}`)}>
                    Book Appointment
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
