import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';

export default function OrderTable({ orders, onStatusChange }) {
  const statusColors = { Confirmed: 'text-amber-600', InKitchen: 'text-sky-600', Served: 'text-emerald-600', Cancelled: 'text-rose-600' };

  const getTotal = (order) => {
    if (order.items && order.items.length > 0) {
      return order.items.reduce((sum, i) => sum + (i.lineTotal || 0), 0);
    }
    return 0;
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-stone-50">
          <tr>
            <th className="px-4 py-3 text-left text-stone-600 font-semibold">Order #</th>
            <th className="px-4 py-3 text-left text-stone-600 font-semibold">Table</th>
            <th className="px-4 py-3 text-left text-stone-600 font-semibold">Items</th>
            <th className="px-4 py-3 text-left text-stone-600 font-semibold">Total</th>
            <th className="px-4 py-3 text-left text-stone-600 font-semibold">Status</th>
            <th className="px-4 py-3 text-left text-stone-600 font-semibold">Placed By</th>
            <th className="px-4 py-3 text-left text-stone-600 font-semibold">Time</th>
            {onStatusChange && <th className="px-4 py-3 text-left text-stone-600 font-semibold">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100">
          {orders.map((order) => (
            <tr key={order.id} className="hover:bg-surface-warm transition-colors">
              <td className="px-4 py-3 font-medium text-stone-800">{order.orderNumber || '-'}</td>
              <td className="px-4 py-3 text-stone-600">{order.tableNumber || '-'}</td>
              <td className="px-4 py-3 text-stone-600">{order.items?.length || 0}</td>
              <td className="px-4 py-3 text-stone-700 font-medium">{formatCurrency(getTotal(order))}</td>
              <td className={`px-4 py-3 font-medium ${statusColors[order.status] || ''}`}>{order.status}</td>
              <td className="px-4 py-3 text-stone-600">{order.placedBy || '-'}</td>
              <td className="px-4 py-3 text-stone-400">{formatDate(order.placedAt)}</td>
              {onStatusChange && (
                <td className="px-4 py-3">
                  {order.status !== 'Served' && order.status !== 'Cancelled' && (
                    <select onChange={(e) => onStatusChange(order.id, e.target.value)} value={order.status} className="border border-stone-200 rounded-lg px-2 py-1 text-xs bg-white focus:ring-2 focus:ring-brand-400 focus:border-transparent">
                      <option value="Confirmed">Confirmed</option>
                      <option value="InKitchen">In Kitchen</option>
                      <option value="Served">Served</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}