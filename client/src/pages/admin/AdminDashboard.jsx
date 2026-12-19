import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Inbox,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react';
import { appointmentService } from '../../services/appointmentService';
import { useToast } from '../../context/ToastContext';
import { AnimatedCounter } from '../../components/ui/AnimatedCounter';
import { StatusBadge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { formatDisplayDate } from '../../utils/formatters';

const PIE_COLORS = ['#0D9488', '#0284C7', '#14B8A6', '#38BDF8', '#0F766E', '#64748B'];

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    appointmentService
      .getStats()
      .then((res) => setStats(res.data))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [toast]);

  if (loading || !stats) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-3xl" />
          ))}
        </div>
        <div className="grid lg:grid-cols-12 gap-6">
          <Skeleton className="lg:col-span-8 h-80 rounded-3xl" />
          <Skeleton className="lg:col-span-4 h-80 rounded-3xl" />
        </div>
      </div>
    );
  }

  const { summary, last7Days, treatmentDistribution, todaySchedule, recentAppointments } = stats;

  const statCards = [
    { label: 'Total Bookings', value: summary.total, icon: CalendarCheck2, tone: 'bg-sky-50 text-brand-sky' },
    { label: "Today's Visits", value: summary.today, icon: Clock, tone: 'bg-teal-50 text-brand-teal' },
    { label: 'Pending', value: summary.pending, icon: TrendingUp, tone: 'bg-amber-50 text-amber-700' },
    { label: 'Confirmed', value: summary.confirmed, icon: Users, tone: 'bg-teal-50 text-brand-tealDark' },
    { label: 'Completed', value: summary.completed, icon: CheckCircle2, tone: 'bg-sky-50 text-sky-700' },
    { label: 'Cancelled', value: summary.cancelled, icon: XCircle, tone: 'bg-rose-50 text-rose-700' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-brand-navy">
            Clinic Overview
          </h1>
          <p className="text-xs text-brand-slate">
            Real-time metrics for Smilix Dental, Navalur.
          </p>
        </div>

        <Link
          to="/admin/contacts"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-brand-navy hover:border-brand-teal shadow-sm transition tabular-nums"
        >
          <Inbox className="h-4 w-4 text-brand-teal" />
          <span>{summary.unreadContacts} Unread Inquiries</span>
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-3xl bg-white border border-slate-200 p-5 shadow-soft"
            >
              <div className={`h-9 w-9 rounded-xl flex items-center justify-center mb-3 ${c.tone}`}>
                <Icon className="h-4 w-4" />
              </div>
              <p className="font-display text-3xl font-extrabold text-brand-navy tabular-nums">
                <AnimatedCounter value={c.value} />
              </p>
              <p className="text-xs font-medium text-brand-slate mt-0.5">{c.label}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-3xl bg-white border border-slate-200 p-6 sm:p-7 shadow-soft">
          <h2 className="font-display text-lg font-bold text-brand-navy mb-4">
            Appointments (Last 7 Days)
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={last7Days}>
                <defs>
                  <linearGradient id="smilixArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0D9488" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#0D9488" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="appointments"
                  stroke="#0D9488"
                  strokeWidth={2.5}
                  fill="url(#smilixArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-3xl bg-white border border-slate-200 p-6 sm:p-7 shadow-soft">
          <h2 className="font-display text-lg font-bold text-brand-navy mb-4">
            Treatments Share
          </h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={treatmentDistribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={48}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {treatmentDistribution.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-1.5 max-h-24 overflow-y-auto text-xs">
            {treatmentDistribution.slice(0, 4).map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2 truncate text-brand-slate">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                  />
                  {item.name}
                </span>
                <span className="font-bold text-brand-navy tabular-nums">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Today's Schedule + Recent Bookings */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200 p-6 sm:p-7 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-brand-navy">
              Today&apos;s Visits
            </h2>
            <Link
              to="/admin/appointments"
              className="text-xs font-semibold text-brand-teal hover:underline"
            >
              Calendar View
            </Link>
          </div>
          {todaySchedule.length === 0 ? (
            <p className="text-xs text-brand-slate py-8 text-center">
              No visits scheduled today.
            </p>
          ) : (
            <div className="space-y-3">
              {todaySchedule.map((a) => (
                <Link
                  key={a._id}
                  to={`/admin/appointments/${a._id}`}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-brand-teal transition"
                >
                  <div>
                    <p className="text-xs font-bold text-brand-teal tabular-nums">
                      {a.appointmentTime}
                    </p>
                    <p className="text-sm font-bold text-brand-navy">{a.patientName}</p>
                    <p className="text-[11px] text-brand-slate">
                      {a.treatment?.title} · {a.doctor?.name || 'Any Specialist'}
                    </p>
                  </div>
                  <StatusBadge status={a.status} />
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 p-6 sm:p-7 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-brand-navy">
              Recent Bookings
            </h2>
            <Link
              to="/admin/appointments"
              className="text-xs font-semibold text-brand-teal hover:underline inline-flex items-center gap-1"
            >
              Manage All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-brand-slate uppercase tracking-wider">
                  <th className="py-2.5 pr-3">ID</th>
                  <th className="py-2.5 pr-3">Patient</th>
                  <th className="py-2.5 pr-3">Treatment</th>
                  <th className="py-2.5 pr-3">Date</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentAppointments.map((a) => (
                  <tr key={a._id} className="hover:bg-sky-50/40">
                    <td className="py-3 pr-3 font-mono font-bold text-brand-teal tabular-nums">
                      <Link to={`/admin/appointments/${a._id}`}>{a.bookingId}</Link>
                    </td>
                    <td className="py-3 pr-3 font-semibold text-brand-navy">{a.patientName}</td>
                    <td className="py-3 pr-3 text-brand-slate">{a.treatment?.title}</td>
                    <td className="py-3 pr-3 text-brand-slate tabular-nums">
                      {formatDisplayDate(a.appointmentDate)}
                    </td>
                    <td className="py-3">
                      <StatusBadge status={a.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
