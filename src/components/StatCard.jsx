export default function StatCard({ title, value, icon: Icon, color = 'orange' }) {
  const colors = {
    orange: 'bg-brand-50 text-brand-600',
    green: 'bg-emerald-50 text-emerald-600',
    blue: 'bg-sky-50 text-sky-600',
    red: 'bg-rose-50 text-rose-600',
  };
  return (
    <div className="bg-surface-card rounded-xl p-6 shadow-sm border border-stone-100 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-stone-500 font-medium">{title}</p>
          <p className="text-2xl font-bold mt-1 text-stone-800">{value}</p>
        </div>
        {Icon && <div className={`p-3 rounded-xl ${colors[color]}`}><Icon size={24} /></div>}
      </div>
    </div>
  );
}