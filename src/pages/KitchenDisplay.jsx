import { useState, useEffect } from 'react';
import { getKitchenQueue } from '../api/kitchen';
import KitchenQueuePanel from '../components/KitchenQueuePanel';
import useSignalR from '../hooks/useSignalR';

export default function KitchenDisplay() {
  const [items, setItems] = useState([]);

  const load = () => { getKitchenQueue().then((r) => setItems(r.data)).catch(() => {}); };
  useEffect(() => { load(); }, []);
  useSignalR({ onNewOrder: load, onKitchenReady: load });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-stone-800">Kitchen Display</h1>
      <KitchenQueuePanel items={items} onRefresh={load} />
    </div>
  );
}