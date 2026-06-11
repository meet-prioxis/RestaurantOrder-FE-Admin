import { updateItemStatus } from '../api/kitchen';
import toast from 'react-hot-toast';

export default function KitchenQueuePanel({ items, onRefresh }) {
  const handleStatus = async (queueId, status) => {
    try {
      await updateItemStatus(queueId, status);
      toast.success('Status updated');
      onRefresh?.();
    } catch {
      toast.error('Failed to update');
    }
  };

  const statusColors = { Pending: 'border-amber-400 bg-amber-50/50', Preparing: 'border-sky-400 bg-sky-50/50', Ready: 'border-emerald-400 bg-emerald-50/50' };
  const statusBadge = { Pending: 'bg-amber-100 text-amber-700', Preparing: 'bg-sky-100 text-sky-700', Ready: 'bg-emerald-100 text-emerald-700' };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map((item) => (
        <div key={item.id} className={`p-4 rounded-xl border-l-4 shadow-sm transition-shadow duration-200 hover:shadow-md ${statusColors[item.status] || 'border-stone-300 bg-white'}`}>
          <div className="flex justify-between items-start">
            <div>
              <p className="font-semibold text-stone-800">{item.menuItemName}</p>
              <p className="text-sm text-stone-500">Qty: {item.quantity} | Table: T{item.tableNumber}</p>
              <p className="text-xs text-stone-400 mt-1">Order: {item.orderNumber}</p>
              {item.specialInstructions && <p className="text-xs text-stone-400 italic mt-1">"{item.specialInstructions}"</p>}
            </div>
            <span className={`text-xs font-medium px-2 py-1 rounded-full ${statusBadge[item.status] || 'bg-stone-100 text-stone-600'}`}>{item.status}</span>
          </div>
          <div className="flex gap-2 mt-3">
            {item.status === 'Pending' && <button onClick={() => handleStatus(item.id, 'Preparing')} className="text-xs bg-sky-500 hover:bg-sky-600 text-white px-3 py-1.5 rounded-lg transition-colors">Start Preparing</button>}
            {item.status === 'Preparing' && <button onClick={() => handleStatus(item.id, 'Ready')} className="text-xs bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-lg transition-colors">Mark Ready</button>}
          </div>
        </div>
      ))}
      {items.length === 0 && <p className="text-stone-400 col-span-full text-center py-10">No items in queue</p>}
    </div>
  );
}