import { Calendar } from 'lucide-react';

export const EmptyState = ({
  icon: Icon = Calendar,
  title = 'Nothing here yet',
  description = 'Try adjusting your filters or check back later.',
  action = null,
}) => (
  <div className="flex flex-col items-center justify-center text-center py-14 px-6 rounded-3xl border border-dashed border-slate-300 bg-slate-50/70">
    <div className="h-14 w-14 rounded-2xl bg-sky-50 text-brand-teal flex items-center justify-center mb-4">
      <Icon className="h-7 w-7" />
    </div>
    <h3 className="font-display text-lg font-bold text-brand-navy">{title}</h3>
    <p className="mt-1.5 max-w-md text-sm text-brand-slate">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);
