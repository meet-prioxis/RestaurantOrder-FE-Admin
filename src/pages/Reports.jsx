import { useState, useEffect } from 'react';
import { getSalesSummary, getTopItems, getGSTSummary } from '../api/reports';
import StatCard from '../components/StatCard';
import RevenueChart from '../components/RevenueChart';
import { DollarSign, TrendingUp, ShoppingBag } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';

const today = new Date().toISOString().split('T')[0];
const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];

export default function Reports() {
  const [activeTab, setActiveTab] = useState('sales');
  const [fromDate, setFromDate] = useState(thirtyDaysAgo);
  const [toDate, setToDate] = useState(today);
  const [salesData, setSalesData] = useState(null);
  const [topItems, setTopItems] = useState([]);
  const [gstData, setGstData] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const from = `${fromDate}T00:00:00`;
      const to = `${toDate}T23:59:59`;
      if (activeTab === 'sales') {
        const res = await getSalesSummary(from, to);
        setSalesData(res.data);
      } else if (activeTab === 'topItems') {
        const res = await getTopItems(toDate, 10);
        setTopItems(res.data);
      } else if (activeTab === 'gst') {
        const res = await getGSTSummary(from, to);
        setGstData(res.data);
      }
    } catch {}
    setLoading(false);
  };

  useEffect(() => { loadData(); }, [activeTab, fromDate, toDate]);

  const tabs = [
    { id: 'sales', label: 'Sales Summary' },
    { id: 'topItems', label: 'Top Items' },
    { id: 'gst', label: 'GST Report' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-stone-800">Reports</h1>

      {/* Date range picker */}
      <div className="flex flex-wrap items-center gap-4 bg-surface-card p-4 rounded-xl shadow-sm border border-stone-100">
        <div className="flex items-center gap-2">
          <label className="text-sm text-stone-500 font-medium">From:</label>
          <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent" />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-stone-500 font-medium">To:</label>
          <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent" />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-stone-100 p-1 rounded-lg w-fit">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === tab.id ? 'bg-surface-card shadow text-brand-700' : 'text-stone-500 hover:text-stone-700'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {loading && <p className="text-stone-400">Loading...</p>}

      {/* Sales Summary Tab */}
      {activeTab === 'sales' && salesData && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard title="Total Orders" value={salesData.totalOrders || 0} icon={ShoppingBag} color="orange" />
            <StatCard title="Total Revenue" value={formatCurrency(salesData.totalSales || 0)} icon={DollarSign} color="green" />
            <StatCard title="Avg Order Value" value={formatCurrency(salesData.averageOrderValue || 0)} icon={TrendingUp} color="blue" />
          </div>
          {salesData.dailyRevenue && <RevenueChart data={salesData.dailyRevenue} />}
        </div>
      )}

      {/* Top Items Tab */}
      {activeTab === 'topItems' && (
        <div className="bg-surface-card rounded-xl p-6 shadow-sm border border-stone-100">
          <h2 className="font-semibold mb-4 text-stone-800">Top 10 Selling Items</h2>
          <table className="w-full text-sm">
            <thead className="bg-stone-50">
              <tr>
                <th className="px-4 py-3 text-left text-stone-600 font-semibold">Rank</th>
                <th className="px-4 py-3 text-left text-stone-600 font-semibold">Item Name</th>
                <th className="px-4 py-3 text-right text-stone-600 font-semibold">Qty Sold</th>
                <th className="px-4 py-3 text-right text-stone-600 font-semibold">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {topItems.map((item, i) => (
                <tr key={i} className="hover:bg-surface-warm transition-colors">
                  <td className="px-4 py-3 font-medium text-stone-800">{i + 1}</td>
                  <td className="px-4 py-3 text-stone-700">{item.itemName}</td>
                  <td className="px-4 py-3 text-right text-stone-600">{item.quantitySold}</td>
                  <td className="px-4 py-3 text-right text-stone-700 font-medium">{formatCurrency(item.revenue || 0)}</td>
                </tr>
              ))}
              {topItems.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-stone-400">No data available</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* GST Report Tab */}
      {activeTab === 'gst' && gstData && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <StatCard title="Total Tax" value={formatCurrency(gstData.totalTax || 0)} icon={DollarSign} color="blue" />
            <StatCard title="CGST" value={formatCurrency(gstData.cgst || 0)} icon={DollarSign} color="orange" />
            <StatCard title="SGST" value={formatCurrency(gstData.sgst || 0)} icon={DollarSign} color="orange" />
            <StatCard title="IGST" value={formatCurrency(gstData.igst || 0)} icon={DollarSign} color="green" />
          </div>
          {gstData.details && (
            <div className="bg-surface-card rounded-xl p-6 shadow-sm border border-stone-100 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-stone-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-stone-600 font-semibold">Date</th>
                    <th className="px-4 py-3 text-right text-stone-600 font-semibold">Orders</th>
                    <th className="px-4 py-3 text-right text-stone-600 font-semibold">Subtotal</th>
                    <th className="px-4 py-3 text-right text-stone-600 font-semibold">CGST</th>
                    <th className="px-4 py-3 text-right text-stone-600 font-semibold">SGST</th>
                    <th className="px-4 py-3 text-right text-stone-600 font-semibold">Grand Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {gstData.details.map((row, i) => (
                    <tr key={i} className="hover:bg-surface-warm transition-colors">
                      <td className="px-4 py-3 text-stone-700">{row.date}</td>
                      <td className="px-4 py-3 text-right text-stone-600">{row.orderCount}</td>
                      <td className="px-4 py-3 text-right text-stone-600">{formatCurrency(row.subtotal)}</td>
                      <td className="px-4 py-3 text-right text-stone-600">{formatCurrency(row.cgst)}</td>
                      <td className="px-4 py-3 text-right text-stone-600">{formatCurrency(row.sgst)}</td>
                      <td className="px-4 py-3 text-right font-medium text-stone-800">{formatCurrency(row.grandTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}