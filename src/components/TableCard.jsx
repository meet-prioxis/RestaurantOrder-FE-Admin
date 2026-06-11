import { useNavigate } from 'react-router-dom';

export default function TableCard({ table }) {
  const navigate = useNavigate();
  const statusColors = {
    Vacant: 'bg-stone-50 border-stone-300 hover:border-stone-400',
    Occupied: 'bg-emerald-50 border-emerald-400 hover:border-emerald-500',
    BillRequested: 'bg-amber-50 border-amber-400 hover:border-amber-500',
    AwaitingPayment: 'bg-rose-50 border-rose-400 hover:border-rose-500',
  };

  const statusBadge = {
    Vacant: 'bg-stone-200 text-stone-600',
    Occupied: 'bg-emerald-100 text-emerald-700',
    BillRequested: 'bg-amber-100 text-amber-700',
    AwaitingPayment: 'bg-rose-100 text-rose-700',
  };

  return (
    <div onClick={() => navigate(`/tables/${table.id}`)} className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 ${statusColors[table.status] || 'bg-stone-50 border-stone-300'}`}>
      <p className="font-bold text-lg text-stone-800">T{table.tableNumber}</p>
      <p className="text-sm text-stone-500">Seats: {table.capacity}</p>
      <span className={`text-xs font-medium mt-2 inline-block px-2 py-0.5 rounded-full ${statusBadge[table.status] || 'bg-stone-200 text-stone-600'}`}>{table.status}</span>
    </div>
  );
}