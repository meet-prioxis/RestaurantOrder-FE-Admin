import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '../utils/formatCurrency';

export default function RevenueChart({ data }) {
  return (
    <div className="bg-surface-card p-6 rounded-xl shadow-sm border border-stone-100">
      <h3 className="font-semibold mb-4 text-stone-800">Revenue Overview</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
          <XAxis dataKey="date" stroke="#78716C" fontSize={12} />
          <YAxis tickFormatter={(v) => `${v}`} stroke="#78716C" fontSize={12} />
          <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ borderRadius: '8px', border: '1px solid #E7E5E4' }} />
          <Bar dataKey="revenue" fill="#F97316" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}