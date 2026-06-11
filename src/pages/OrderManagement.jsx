import { useState, useEffect } from 'react';
import { getOrdersBySession, updateOrderStatus, getTableOrderHistory } from '../api/orders';
import { getTables } from '../api/tables';
import OrderTable from '../components/OrderTable';
import useSignalR from '../hooks/useSignalR';
import toast from 'react-hot-toast';

export default function OrderManagement() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('All');

  const load = async () => {
    try {
      const tablesRes = await getTables();
      const tables = tablesRes.data;
      const today = new Date().toISOString().split('T')[0];
      const allOrders = [];
      const seenOrderIds = new Set();

      // Fetch orders from active sessions (real-time)
      const activeTables = tables.filter((t) => t.activeSessionId);
      for (const table of activeTables) {
        try {
          const ordersRes = await getOrdersBySession(table.activeSessionId);
          for (const o of ordersRes.data) {
            if (!seenOrderIds.has(o.id)) {
              seenOrderIds.add(o.id);
              allOrders.push({ ...o, tableNumber: table.tableNumber });
            }
          }
        } catch {}
      }

      // Fetch today's order history from all tables (includes completed sessions)
      for (const table of tables) {
        try {
          const historyRes = await getTableOrderHistory(table.id, today);
          for (const o of historyRes.data) {
            if (!seenOrderIds.has(o.id)) {
              seenOrderIds.add(o.id);
              allOrders.push({ ...o, tableNumber: table.tableNumber });
            }
          }
        } catch {}
      }

      // Sort by most recent first
      allOrders.sort((a, b) => new Date(b.placedAt) - new Date(a.placedAt));
      setOrders(allOrders);
    } catch {}
  };

  useEffect(() => { load(); }, []);
  useSignalR({ onNewOrder: load, onOrderStatus: load });

  const handleStatusChange = async (orderId, status) => {
    try {
      await updateOrderStatus(orderId, status);
      toast.success('Updated');
      load();
    } catch { toast.error('Failed'); }
  };

  const filtered = filter === 'All' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-800">Orders</h1>
        <div className="flex gap-2">
          {['All', 'Confirmed', 'InKitchen', 'Served', 'Cancelled'].map((s) => (
            <button key={s} onClick={() => setFilter(s)} className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${filter === s ? 'bg-brand-500 text-white shadow-sm' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}>{s === 'InKitchen' ? 'In Kitchen' : s}</button>
          ))}
        </div>
      </div>
      <div className="bg-surface-card rounded-xl shadow-sm border border-stone-100">
        <OrderTable orders={filtered} onStatusChange={handleStatusChange} />
      </div>
    </div>
  );
}