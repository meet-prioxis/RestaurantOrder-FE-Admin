import { useState, useEffect } from 'react';
import { UtensilsCrossed, Table2, DollarSign, Clock } from 'lucide-react';
import StatCard from '../components/StatCard';
import TableCard from '../components/TableCard';
import { getDailySummary } from '../api/reports';
import { getTables } from '../api/tables';
import useSignalR from '../hooks/useSignalR';
import { formatCurrency } from '../utils/formatCurrency';

export default function Dashboard() {
  const [stats, setStats] = useState({});
  const [tables, setTables] = useState([]);

  const load = async () => {
    try {
      const [summaryRes, tablesRes] = await Promise.all([
        getDailySummary(),
        getTables(),
      ]);
      setStats(summaryRes.data);
      setTables(tablesRes.data);
    } catch {}
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  useSignalR({ onNewOrder: load, onOrderStatus: load, onTableStatus: load, onPayment: load });

  const occupiedCount = tables.filter((t) => t.status === 'Occupied').length;
  const pendingPayments = tables.filter((t) => t.status === 'AwaitingPayment').length;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-stone-800">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Tables Occupied" value={occupiedCount} icon={Table2} color="blue" />
        <StatCard title="Today's Orders" value={stats.totalOrders || 0} icon={UtensilsCrossed} color="orange" />
        <StatCard title="Today Revenue" value={formatCurrency(stats.totalSales || 0)} icon={DollarSign} color="green" />
        <StatCard title="Pending Payments" value={pendingPayments} icon={Clock} color="red" />
      </div>

      {/* Live table grid */}
      <div>
        <h2 className="font-semibold mb-3 text-stone-700">Live Table Status</h2>
        <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-8 gap-3">
          {tables.map((t) => (
            <TableCard key={t.id} table={t} />
          ))}
        </div>
      </div>
    </div>
  );
}