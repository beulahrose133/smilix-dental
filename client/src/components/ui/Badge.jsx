import { STATUS_COLORS } from '../../utils/formatters';

export const StatusBadge = ({ status }) => {
  const classes =
    STATUS_COLORS[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${classes}`}
    >
      {status}
    </span>
  );
};

export const CategoryBadge = ({ children, className = '' }) => (
  <span
    className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-sky-50 text-brand-tealDark border border-sky-200/80 ${className}`}
  >
    {children}
  </span>
);
