import { useState, useEffect, useRef } from 'react';
import { Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import { getTables } from '../api/tables';

export default function Navbar() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const [pendingCount, setPendingCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [showPanel, setShowPanel] = useState(false);
  const panelRef = useRef(null);

  useEffect(() => {
    const fetchPending = () => {
      getTables().then((res) => {
        const activeTables = res.data.filter((t) => t.status !== 'Vacant');
        setPendingCount(activeTables.length);
        setNotifications(activeTables.map((t) => ({
          id: t.id,
          tableNumber: t.tableNumber,
          status: t.status,
        })));
      }).catch(() => {});
    };
    fetchPending();
    const interval = setInterval(fetchPending, 30000);
    return () => clearInterval(interval);
  }, []);

  // Close panel on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setShowPanel(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const statusLabels = {
    Occupied: 'Active order',
    BillRequested: 'Bill requested',
    AwaitingPayment: 'Awaiting payment',
  };

  const statusColors = {
    Occupied: 'text-green-600',
    BillRequested: 'text-orange-600',
    AwaitingPayment: 'text-red-600',
  };

  return (
    <header className="bg-surface-card border-b border-stone-200/70 px-6 py-4 flex items-center justify-between shadow-sm">
      <h2 className="text-lg font-semibold text-stone-800">Admin Dashboard</h2>
      <div className="flex items-center gap-4">
        <div className="relative" ref={panelRef}>
          <button onClick={() => setShowPanel(!showPanel)} className="relative p-2 rounded-lg hover:bg-brand-50 transition-colors duration-200">
            <Bell size={20} className="text-stone-500" />
            {pendingCount > 0 && (
              <span className="absolute top-0 right-0 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                {pendingCount}
              </span>
            )}
          </button>

          {showPanel && (
            <div className="absolute right-0 top-12 w-80 bg-surface-card rounded-xl shadow-xl border border-stone-200 z-50 overflow-hidden">
              <div className="px-4 py-3 border-b bg-brand-50">
                <p className="font-semibold text-sm text-brand-800">Notifications ({pendingCount})</p>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="px-4 py-6 text-center text-stone-400 text-sm">All tables are vacant</p>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      onClick={() => { navigate(`/tables/${n.id}`); setShowPanel(false); }}
                      className="w-full px-4 py-3 flex items-center justify-between hover:bg-surface-warm transition-colors duration-150 border-b border-stone-100 last:border-b-0 text-left"
                    >
                      <div>
                        <p className="text-sm font-medium text-stone-800">Table {n.tableNumber}</p>
                        <p className={`text-xs font-medium ${statusColors[n.status] || 'text-stone-500'}`}>
                          {statusLabels[n.status] || n.status}
                        </p>
                      </div>
                      <span className="text-xs text-brand-500">View →</span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
        <span className="text-sm text-stone-600 font-medium">{user?.fullName || 'Admin'}</span>
      </div>
    </header>
  );
}