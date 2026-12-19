import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { treatmentService } from '../../services/treatmentService';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/ui/Button';
import { CategoryBadge } from '../../components/ui/Badge';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Skeleton } from '../../components/ui/Skeleton';

const INITIAL_FORM = {
  title: '',
  slug: '',
  category: 'Cosmetic',
  shortDescription: '',
  description: '',
  duration: '45 mins',
  priceRange: '₹5,000 – ₹15,000',
  benefitsText: 'Pain-free protocol, Digital planning',
  image: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=1000&q=80',
};

export const AdminTreatments = () => {
  const [treatments, setTreatments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const toast = useToast();

  const load = useCallback(() => {
    setLoading(true);
    treatmentService
      .getAll({ includeInactive: true })
      .then((res) => setTreatments(res.data || []))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setEditing(t);
    setForm({
      title: t.title,
      slug: t.slug,
      category: t.category,
      shortDescription: t.shortDescription,
      description: t.description,
      duration: t.duration,
      priceRange: t.priceRange || '',
      benefitsText: (t.benefits || []).join(', '),
      image: t.image,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title: form.title,
      slug:
        form.slug ||
        form.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, ''),
      category: form.category,
      shortDescription: form.shortDescription,
      description: form.description,
      duration: form.duration,
      priceRange: form.priceRange,
      benefits: form.benefitsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      image: form.image,
    };

    try {
      if (editing) {
        await treatmentService.update(editing._id, payload);
        toast.success('Treatment updated.');
      } else {
        await treatmentService.create(payload);
        toast.success('Treatment created.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await treatmentService.remove(deleteTarget._id);
      toast.success('Treatment deleted.');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const fieldClass =
    'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-brand-navy focus:bg-white focus:outline-none focus:border-brand-teal';

  return (
    <div className="space-y-6">
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Treatment?"
        message={`Delete "${deleteTarget?.title}" from the catalog?`}
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-brand-navy">
            Treatments Catalog
          </h1>
          <p className="text-xs text-brand-slate">
            Add, edit, or organize hospital treatment offerings.
          </p>
        </div>
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Treatment
        </Button>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full rounded-3xl" />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {treatments.map((t) => (
            <div
              key={t._id}
              className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-soft flex flex-col justify-between"
            >
              <div>
                <img src={t.image} alt={t.title} className="h-36 w-full object-cover" />
                <div className="p-5 space-y-2">
                  <CategoryBadge>{t.category}</CategoryBadge>
                  <h2 className="font-display font-bold text-base text-brand-navy">{t.title}</h2>
                  <p className="text-xs text-brand-slate line-clamp-2 leading-relaxed">
                    {t.shortDescription}
                  </p>
                </div>
              </div>
              <div className="px-5 pb-5 flex justify-end gap-2">
                <Button size="sm" variant="outline" onClick={() => openEdit(t)}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button size="sm" variant="danger" onClick={() => setDeleteTarget(t)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 p-6 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-brand-navy">
                {editing ? 'Edit Treatment' : 'Add Treatment'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-brand-navy"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <input
                required
                placeholder="Treatment Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={fieldClass}
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className={fieldClass}
                >
                  {['Cosmetic', 'Surgical', 'Kids', 'Orthodontics', 'General'].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Duration (e.g., 45 mins)"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  className={fieldClass}
                />
              </div>
              <input
                required
                placeholder="Short Summary"
                value={form.shortDescription}
                onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                className={fieldClass}
              />
              <textarea
                required
                rows={3}
                placeholder="Full Clinical Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className={fieldClass}
              />
              <input
                required
                placeholder="Benefits (comma separated)"
                value={form.benefitsText}
                onChange={(e) => setForm({ ...form, benefitsText: e.target.value })}
                className={fieldClass}
              />
              <input
                required
                placeholder="Image URL"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                className={fieldClass}
              />
              <Button type="submit" loading={saving} className="w-full">
                {editing ? 'Save Changes' : 'Create Treatment'}
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
