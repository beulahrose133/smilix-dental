import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { doctorService } from '../../services/doctorService';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/ui/Button';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Skeleton } from '../../components/ui/Skeleton';

const INITIAL_FORM = {
  name: '',
  qualification: 'BDS, MDS',
  experience: 5,
  specializationText: 'Dental Implants, Cosmetic Dentistry',
  daysText: 'Mon, Tue, Wed, Thu, Fri, Sat',
  timings: '09:30 AM - 07:30 PM',
  bio: '',
  image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=800&q=80',
  rating: 4.9,
};

export const AdminDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const toast = useToast();

  const load = useCallback(() => {
    setLoading(true);
    doctorService
      .getAll({ includeInactive: true })
      .then((res) => setDoctors(res.data || []))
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

  const openEdit = (doc) => {
    setEditing(doc);
    setForm({
      name: doc.name,
      qualification: doc.qualification,
      experience: doc.experience,
      specializationText: (doc.specialization || []).join(', '),
      daysText: (doc.availability?.days || []).join(', '),
      timings: doc.availability?.timings || '09:30 AM - 07:30 PM',
      bio: doc.bio,
      image: doc.image,
      rating: doc.rating || 4.9,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name,
      qualification: form.qualification,
      experience: Number(form.experience),
      specialization: form.specializationText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      availability: {
        days: form.daysText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        timings: form.timings,
      },
      bio: form.bio,
      image: form.image,
      rating: Number(form.rating),
    };

    try {
      if (editing) {
        await doctorService.update(editing._id, payload);
        toast.success('Doctor profile updated.');
      } else {
        await doctorService.create(payload);
        toast.success('New doctor added.');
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
      await doctorService.remove(deleteTarget._id);
      toast.success('Doctor removed.');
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
        title="Remove Doctor?"
        message={`Remove ${deleteTarget?.name} from the hospital directory?`}
        confirmText="Remove"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-brand-navy">
            Doctors Directory
          </h1>
          <p className="text-xs text-brand-slate">
            Manage MDS specialists and weekly clinic schedules.
          </p>
        </div>
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Doctor
        </Button>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full rounded-3xl" />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {doctors.map((doc) => (
            <div
              key={doc._id}
              className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3 shadow-soft"
            >
              <div className="flex items-center gap-3.5">
                <img
                  src={doc.image}
                  alt={doc.name}
                  className="h-14 w-14 rounded-2xl object-cover object-top border border-slate-200"
                />
                <div className="min-w-0">
                  <h2 className="font-display font-bold text-base text-brand-navy truncate">
                    {doc.name}
                  </h2>
                  <p className="text-xs font-semibold text-brand-teal truncate">
                    {doc.qualification}
                  </p>
                  <p className="text-[11px] text-brand-slate tabular-nums">
                    {doc.experience}+ yrs exp
                  </p>
                </div>
              </div>
              <p className="text-xs text-brand-slate line-clamp-2 leading-relaxed">{doc.bio}</p>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <Button size="sm" variant="outline" onClick={() => openEdit(doc)}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button size="sm" variant="danger" onClick={() => setDeleteTarget(doc)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 p-6 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-brand-navy">
                {editing ? 'Edit Doctor' : 'Add Specialist'}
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
                placeholder="Doctor Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={fieldClass}
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Qualification"
                  value={form.qualification}
                  onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                  className={fieldClass}
                />
                <input
                  required
                  type="number"
                  placeholder="Experience (yrs)"
                  value={form.experience}
                  onChange={(e) => setForm({ ...form, experience: e.target.value })}
                  className={fieldClass}
                />
              </div>
              <input
                required
                placeholder="Specializations (comma separated)"
                value={form.specializationText}
                onChange={(e) => setForm({ ...form, specializationText: e.target.value })}
                className={fieldClass}
              />
              <input
                required
                placeholder="Availability Timings"
                value={form.timings}
                onChange={(e) => setForm({ ...form, timings: e.target.value })}
                className={fieldClass}
              />
              <input
                required
                placeholder="Photo URL"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                className={fieldClass}
              />
              <textarea
                required
                rows={3}
                placeholder="Short Bio"
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className={fieldClass}
              />
              <Button type="submit" loading={saving} className="w-full">
                {editing ? 'Save Changes' : 'Create Doctor'}
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
