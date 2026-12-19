import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Download,
  Eye,
  Kanban,
  Search,
  Table2,
  Trash2,
} from 'lucide-react';
import { appointmentService } from '../../services/appointmentService';
import { doctorService } from '../../services/doctorService';
import { treatmentService } from '../../services/treatmentService';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { formatDisplayDate } from '../../utils/formatters';
import { exportAppointmentsCSV } from '../../utils/calendar';

const STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

export const AdminAppointments = () => {
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'calendar' | 'kanban'
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [doctorFilter, setDoctorFilter] = useState('All');
  const [treatmentFilter, setTreatmentFilter] = useState('All');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });

  const [selectedIds, setSelectedIds] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [draggedId, setDraggedId] = useState(null);

  const toast = useToast();

  useEffect(() => {
    Promise.all([doctorService.getAll(), treatmentService.getAll()])
      .then(([dRes, tRes]) => {
        setDoctors(dRes.data || []);
        setTreatments(tRes.data || []);
      })
      .catch(() => {});
  }, []);

  const fetchAppointments = useCallback(() => {
    setLoading(true);
    appointmentService
      .getAdminList({
        search: search || undefined,
        status: statusFilter,
        date: dateFilter || undefined,
        doctor: doctorFilter,
        treatment: treatmentFilter,
        sortBy,
        sortOrder,
        page: viewMode === 'table' ? page : 1,
        limit: viewMode === 'table' ? 10 : 80,
      })
      .then((res) => {
        setAppointments(res.data || []);
        setPagination(res.pagination || { total: 0, page: 1, totalPages: 1 });
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [
    search,
    statusFilter,
    dateFilter,
    doctorFilter,
    treatmentFilter,
    sortBy,
    sortOrder,
    page,
    viewMode,
    toast,
  ]);

  useEffect(() => {
    const timer = setTimeout(fetchAppointments, 180);
    return () => clearTimeout(timer);
  }, [fetchAppointments]);

  const handleStatusChange = async (id, nextStatus) => {
    try {
      await appointmentService.updateStatus(id, nextStatus);
      setAppointments((prev) =>
        prev.map((a) => (a._id === id ? { ...a, status: nextStatus } : a))
      );
      toast.success(`Updated to ${nextStatus}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleBulkStatus = async (nextStatus) => {
    if (selectedIds.length === 0) return;
    try {
      await Promise.all(
        selectedIds.map((id) => appointmentService.updateStatus(id, nextStatus))
      );
      toast.success(`Updated ${selectedIds.length} appointments to ${nextStatus}`);
      setSelectedIds([]);
      fetchAppointments();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await appointmentService.remove(deleteTarget._id);
      toast.success('Appointment deleted.');
      setDeleteTarget(null);
      fetchAppointments();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const groupedByDate = useMemo(() => {
    const map = new Map();
    appointments.forEach((a) => {
      if (!map.has(a.appointmentDate)) map.set(a.appointmentDate, []);
      map.get(a.appointmentDate).push(a);
    });
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [appointments]);

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const filterControlClass =
    'rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-brand-navy focus:bg-white focus:outline-none focus:border-brand-teal';

  return (
    <div className="space-y-6">
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Appointment?"
        message={`Remove ${deleteTarget?.bookingId} (${deleteTarget?.patientName}) permanently?`}
        confirmText="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Header & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-brand-navy">
            Appointments
          </h1>
          <p className="text-xs text-brand-slate">
            Search, filter, update status, or switch between Table, By Date, and Kanban views.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-slate-200 bg-white p-1 shadow-sm">
            {[
              { id: 'table', label: 'Table', icon: Table2 },
              { id: 'calendar', label: 'By Date', icon: Calendar },
              { id: 'kanban', label: 'Kanban', icon: Kanban },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                    viewMode === tab.id
                      ? 'bg-brand-teal text-white'
                      : 'text-brand-slate hover:text-brand-navy'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" /> {tab.label}
                </button>
              );
            })}
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={() => exportAppointmentsCSV(appointments)}
          >
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-3xl bg-white border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 shadow-soft">
        <div className="relative lg:col-span-2">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search patient name, phone, or SMX ID..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2 text-xs text-brand-navy focus:bg-white focus:outline-none focus:border-brand-teal"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className={filterControlClass}
        >
          <option value="All">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => {
            setDateFilter(e.target.value);
            setPage(1);
          }}
          className={`${filterControlClass} tabular-nums`}
        />

        <select
          value={doctorFilter}
          onChange={(e) => {
            setDoctorFilter(e.target.value);
            setPage(1);
          }}
          className={filterControlClass}
        >
          <option value="All">All Doctors</option>
          {doctors.map((d) => (
            <option key={d._id} value={d._id}>
              {d.name}
            </option>
          ))}
        </select>

        <select
          value={treatmentFilter}
          onChange={(e) => {
            setTreatmentFilter(e.target.value);
            setPage(1);
          }}
          className={filterControlClass}
        >
          <option value="All">All Treatments</option>
          {treatments.map((t) => (
            <option key={t._id} value={t._id}>
              {t.title}
            </option>
          ))}
        </select>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-bold text-brand-navy tabular-nums">
            {selectedIds.length} selected
          </span>
          <div className="flex flex-wrap gap-2">
            {STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleBulkStatus(s)}
                className="px-3 py-1 rounded-xl bg-white text-xs font-bold text-brand-navy border border-slate-200 hover:border-brand-teal transition"
              >
                Mark {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <Skeleton className="h-80 w-full rounded-3xl" />
      ) : appointments.length === 0 ? (
        <EmptyState
          title="No appointments match your filters"
          description="Clear filters or wait for new patient bookings."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch('');
                setStatusFilter('All');
                setDateFilter('');
                setDoctorFilter('All');
                setTreatmentFilter('All');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : viewMode === 'table' ? (
        /* TABLE VIEW */
        <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-brand-slate uppercase">
                  <th className="p-3.5">
                    <input
                      type="checkbox"
                      aria-label="Select all"
                      checked={
                        appointments.length > 0 && selectedIds.length === appointments.length
                      }
                      onChange={(e) =>
                        setSelectedIds(
                          e.target.checked ? appointments.map((a) => a._id) : []
                        )
                      }
                    />
                  </th>
                  <th
                    className="p-3.5 cursor-pointer"
                    onClick={() => {
                      setSortBy('bookingId');
                      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
                    }}
                  >
                    Booking ID
                  </th>
                  <th
                    className="p-3.5 cursor-pointer"
                    onClick={() => {
                      setSortBy('patientName');
                      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
                    }}
                  >
                    Patient
                  </th>
                  <th className="p-3.5">Treatment / Doctor</th>
                  <th
                    className="p-3.5 cursor-pointer"
                    onClick={() => {
                      setSortBy('appointmentDate');
                      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
                    }}
                  >
                    Schedule
                  </th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((a) => (
                  <tr key={a._id} className="hover:bg-sky-50/40">
                    <td className="p-3.5">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(a._id)}
                        onChange={() => toggleSelect(a._id)}
                      />
                    </td>
                    <td className="p-3.5 font-mono font-bold text-brand-teal tabular-nums">
                      <Link to={`/admin/appointments/${a._id}`} className="hover:underline">
                        {a.bookingId}
                      </Link>
                    </td>
                    <td className="p-3.5">
                      <p className="font-bold text-brand-navy">{a.patientName}</p>
                      <p className="text-[11px] text-brand-slate tabular-nums">+91 {a.phone}</p>
                    </td>
                    <td className="p-3.5">
                      <p className="font-semibold text-brand-navy">{a.treatment?.title}</p>
                      <p className="text-[11px] text-brand-slate">
                        {a.doctor?.name || 'Any Available'}
                      </p>
                    </td>
                    <td className="p-3.5 tabular-nums">
                      <p className="font-semibold text-brand-navy">
                        {formatDisplayDate(a.appointmentDate)}
                      </p>
                      <p className="text-[11px] text-brand-teal font-semibold">
                        {a.appointmentTime}
                      </p>
                    </td>
                    <td className="p-3.5">
                      <select
                        value={a.status}
                        onChange={(e) => handleStatusChange(a._id, e.target.value)}
                        aria-label={`Status for ${a.bookingId}`}
                        className="rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-brand-navy focus:outline-none focus:border-brand-teal"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                      <Link
                        to={`/admin/appointments/${a._id}`}
                        className="inline-flex p-1.5 rounded-lg border border-slate-200 hover:border-brand-teal text-brand-navy transition"
                        title="View Details"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(a)}
                        className="inline-flex p-1.5 rounded-lg border border-slate-200 hover:border-rose-500 text-rose-500 transition"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-brand-slate tabular-nums">
              Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Prev
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      ) : viewMode === 'calendar' ? (
        /* DATE / CALENDAR GROUPED VIEW */
        <div className="space-y-4">
          {groupedByDate.map(([dateStr, items]) => (
            <div
              key={dateStr}
              className="rounded-3xl bg-white border border-slate-200 p-5 shadow-soft"
            >
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
                <h2 className="font-display font-bold text-base text-brand-navy flex items-center gap-2 tabular-nums">
                  <Calendar className="h-4 w-4 text-brand-teal" /> {formatDisplayDate(dateStr)}
                </h2>
                <span className="text-xs font-semibold text-brand-slate tabular-nums">
                  {items.length} booking{items.length > 1 ? 's' : ''}
                </span>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {items.map((a) => (
                  <Link
                    key={a._id}
                    to={`/admin/appointments/${a._id}`}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 hover:border-brand-teal transition flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs font-bold text-brand-teal tabular-nums">
                        {a.appointmentTime}
                      </p>
                      <p className="text-sm font-bold text-brand-navy">{a.patientName}</p>
                      <p className="text-[11px] text-brand-slate">
                        {a.treatment?.title} • {a.bookingId}
                      </p>
                    </div>
                    <StatusBadge status={a.status} />
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* KANBAN BOARD VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {STATUSES.map((colStatus) => {
            const colItems = appointments.filter((a) => a.status === colStatus);
            return (
              <div
                key={colStatus}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (draggedId) {
                    handleStatusChange(draggedId, colStatus);
                    setDraggedId(null);
                  }
                }}
                className="rounded-3xl bg-slate-100/80 border border-slate-200 p-4 min-h-[360px]"
              >
                <div className="flex items-center justify-between mb-3">
                  <StatusBadge status={colStatus} />
                  <span className="text-xs font-bold text-brand-slate tabular-nums">
                    {colItems.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {colItems.map((a) => (
                    <div
                      key={a._id}
                      draggable
                      onDragStart={() => setDraggedId(a._id)}
                      className="cursor-grab active:cursor-grabbing rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <Link
                          to={`/admin/appointments/${a._id}`}
                          className="font-mono text-[11px] font-bold text-brand-teal hover:underline tabular-nums"
                        >
                          {a.bookingId}
                        </Link>
                        <span className="text-[11px] text-brand-slate tabular-nums">
                          {a.appointmentTime}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-brand-navy">{a.patientName}</p>
                      <p className="text-[11px] text-brand-slate">{a.treatment?.title}</p>
                      <p className="text-[11px] text-brand-slate tabular-nums">
                        {formatDisplayDate(a.appointmentDate)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
