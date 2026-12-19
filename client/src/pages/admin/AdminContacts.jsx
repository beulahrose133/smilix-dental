import { useCallback, useEffect, useState } from 'react';
import { CheckCheck, Inbox, Mail, Phone, Trash2 } from 'lucide-react';
import { contactService } from '../../services/contactService';
import { useToast } from '../../context/ToastContext';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { ConfirmModal } from '../../components/ui/ConfirmModal';

export const AdminContacts = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const toast = useToast();

  const load = useCallback(() => {
    setLoading(true);
    contactService
      .getAdminList()
      .then((res) => setContacts(res.data || []))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleRead = async (c) => {
    try {
      await contactService.markRead(c._id, !c.isRead);
      setContacts((prev) =>
        prev.map((item) => (item._id === c._id ? { ...item, isRead: !c.isRead } : item))
      );
      toast.success(c.isRead ? 'Marked unread.' : 'Marked as read.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    try {
      await contactService.remove(deleteTarget._id);
      toast.success('Inquiry deleted.');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Inquiry?"
        message={`Delete message from ${deleteTarget?.name}?`}
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-brand-navy">
          Messages Inbox
        </h1>
        <p className="text-xs text-brand-slate">
          Patient inquiries submitted from the Contact page.
        </p>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full rounded-3xl" />
      ) : contacts.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="Inbox is empty"
          description="No patient contact messages right now."
        />
      ) : (
        <div className="space-y-3">
          {contacts.map((c) => (
            <div
              key={c._id}
              className={`rounded-3xl border p-6 transition shadow-soft ${
                c.isRead
                  ? 'bg-white border-slate-200'
                  : 'bg-sky-50/70 border-sky-200'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    {!c.isRead && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-teal text-white">
                        New
                      </span>
                    )}
                    <h2 className="font-display font-bold text-base text-brand-navy">
                      {c.subject}
                    </h2>
                  </div>
                  <p className="text-xs font-semibold text-brand-slate">
                    {c.name} •{' '}
                    <a
                      href={`tel:${c.phone}`}
                      className="text-brand-teal inline-flex items-center gap-1 tabular-nums"
                    >
                      <Phone className="h-3 w-3" /> {c.phone}
                    </a>{' '}
                    •{' '}
                    <a href={`mailto:${c.email}`} className="inline-flex items-center gap-1">
                      <Mail className="h-3 w-3" /> {c.email}
                    </a>
                  </p>
                  <p className="text-sm text-brand-navy pt-1 leading-relaxed">{c.message}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleRead(c)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-brand-navy hover:border-brand-teal transition"
                  >
                    <CheckCheck className="h-3.5 w-3.5 text-brand-teal" />
                    {c.isRead ? 'Mark Unread' : 'Mark Read'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(c)}
                    className="p-2 rounded-xl border border-slate-200 bg-white text-rose-500 hover:border-rose-500 transition"
                    aria-label="Delete inquiry"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
