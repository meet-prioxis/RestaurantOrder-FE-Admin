import { useState, useEffect } from 'react';
import { getTables } from '../api/tables';
import TableCard from '../components/TableCard';
import useSignalR from '../hooks/useSignalR';

export default function Tables() {
  const [tables, setTables] = useState([]);

  const load = () => { getTables().then((r) => setTables(r.data)).catch(() => {}); };
  useEffect(() => { load(); }, []);
  useSignalR({ onTableStatus: load });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-stone-800">Tables</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {tables.map((t) => <TableCard key={t.id} table={t} />)}
      </div>
    </div>
  );
}