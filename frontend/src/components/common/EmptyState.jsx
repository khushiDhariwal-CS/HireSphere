export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-start justify-center rounded-2xl border  border-slate-200 bg-white px-6 py-12 text-left">
    {Icon && (
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
        <Icon className="h-6 w-6" />
      </div>
    )}
    <h3 className="text-2xl font-bold text-slate-900">{title}</h3>
    {description && <p className="mt-1 max-w-sm text-base text-slate-600">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);
