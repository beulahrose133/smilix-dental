import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  MessageCircle,
  Phone,
  Save,
  Trash2,
  XCircle,
} from 'lucide-react';
import { appointmentService } from '../../services/appointmentService';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { formatDisplayDate } from '../../utils/formatters';

export const AdminAppointmentDetail = () => {
  const { id } = useParams();
  const [appt, setAppt] = useState(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  const load = useCallback(() => {
    setLoading(true);
    appointmentService
      .getAdminById(id)
      .then((res) => {
        setAppt(res.data);
        setNotes(res.data.notes || '');
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [id, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const changeStatus = async (status) => {
    setSaving(true);
    try {
      const res = await appointmentService.updateStatus(
        id,
        status,
        `Marked ${status} from detail view.`
      );
      setAppt(res.data);
      toast.success(`Appointment marked ${status}.`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const saveNotes = async () => {
    setSaving(true);
    try {
      const res = await appointmentService.update(id, { notes });
      setAppt(res.data);
      toast.success('Internal clinical notes saved.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await appointmentService.remove(id);
      toast.success('Appointment deleted.');
      navigate('/admin/appointments');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-72 w-full rounded-3xl" />
      </div>
    );
  }

  if (!appt) {
    return (
      <div className="text-center py-12 space-y-3">
        <p className="font-display font-bold text-brand-navy">Appointment not found</p>
        <Button onClick={() => navigate('/admin/appointments')}>Back to Appointments</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ConfirmModal
        isOpen={deleteOpen}
        title="Delete Appointment?"
        message={`This permanently removes booking ${appt.bookingId} for ${appt.patientName}.`}
        confirmText="Delete Permanently"
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/appointments"
            className="p-2 rounded-xl border border-slate-200 bg-white text-brand-navy hover:border-brand-teal transition"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-display text-2xl font-extrabold font-mono text-brand-teal tabular-nums">
                {appt.bookingId}
              </h1>
              <StatusBadge status={appt.status} />
            </div>
            <p className="text-xs text-brand-slate tabular-nums">
              Created {new Date(appt.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" loading={saving} onClick={() => changeStatus('Confirmed')}>
            <CheckCircle2 className="h-4 w-4 text-brand-teal" /> Confirm
          </Button>
          <Button size="sm" loading={saving} onClick={() => changeStatus('Completed')}>
            <CheckCircle2 className="h-4 w-4" /> Complete
          </Button>
          <Button size="sm" variant="outline" loading={saving} onClick={() => changeStatus('Cancelled')}>
            <XCircle className="h-4 w-4 text-rose-500" /> Cancel
          </Button>
          <Button size="sm" variant="danger" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-4 shadow-soft">
            <h2 className="font-display text-lg font-bold text-brand-navy">Patient Details</h2>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-brand-slate">Patient Name</p>
                <p className="font-bold text-brand-navy">{appt.patientName}</p>
              </div>
              <div>
                <p className="text-xs text-brand-slate">Phone</p>
                <a
                  href={`tel:+91${appt.phone}`}
                  className="font-bold text-brand-teal inline-flex items-center gap-1 tabular-nums"
                >
                  <Phone className="h-3.5 w-3.5" /> +91 {appt.phone}
                </a>
              </div>
              <div>
                <p className="text-xs text-brand-slate">Email</p>
                <a
                  href={`mailto:${appt.email}`}
                  className="font-semibold text-brand-navy inline-flex items-center gap-1"
                >
                  <Mail className="h-3.5 w-3.5 text-slate-400" /> {appt.email}
                </a>
              </div>
              <div className="flex items-end">
                <a
                  href={`https://wa.me/91${appt.phone}?text=${encodeURIComponent(
                    `Hello ${appt.patientName}, your Smilix Dental appointment (${appt.bookingId}) on ${appt.appointmentDate} at ${appt.appointmentTime} is ${appt.status}.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 text-white px-3.5 py-2 text-xs font-bold hover:bg-emerald-700 transition"
                >
                  <MessageCircle className="h-4 w-4" /> Message on WhatsApp
                </a>
              </div>
            </div>

            <hr className="border-slate-100" />

            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-brand-slate">Treatment</p>
                <p className="font-bold text-brand-navy">{appt.treatment?.title}</p>
              </div>
              <div>
                <p className="text-xs text-brand-slate">Assigned Doctor</p>
                <p className="font-bold text-brand-navy">
                  {appt.doctor?.name || 'Any Available Specialist'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-brand-teal" />
                <span className="font-semibold text-brand-navy tabular-nums">
                  {formatDisplayDate(appt.appointmentDate)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-brand-teal" />
                <span className="font-semibold text-brand-navy tabular-nums">
                  {appt.appointmentTime}
                </span>
              </div>
            </div>

            {appt.message && (
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs">
                <p className="font-bold text-brand-slate uppercase mb-1">Patient Note</p>
                <p className="text-brand-navy">{appt.message}</p>
              </div>
            )}
          </div>

          <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-3 shadow-soft">
            <h2 className="font-display text-lg font-bold text-brand-navy">
              Internal Clinic Notes
            </h2>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add doctor instructions, X-ray notes, or call confirmation remarks..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-brand-navy focus:bg-white focus:outline-none focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/15"
            />
            <Button size="sm" loading={saving} onClick={saveNotes}>
              <Save className="h-4 w-4" /> Save Notes
            </Button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200 p-6 space-y-4 shadow-soft">
          <h2 className="font-display text-lg font-bold text-brand-navy">Status History</h2>
          <div className="space-y-4">
            {(appt.statusHistory || [])
              .slice()
              .reverse()
              .map((h, i) => (
                <div key={i} className="flex gap-3">
                  <div className="mt-1 h-2.5 w-2.5 rounded-full bg-brand-teal shrink-0" />
                  <div className="text-xs">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={h.status} />
                      <span className="text-brand-slate">by {h.updatedBy}</span>
                    </div>
                    <p className="mt-1 text-brand-navy">{h.note}</p>
                    <p className="text-[11px] text-brand-slate mt-0.5 tabular-nums">
                      {new Date(h.updatedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};
