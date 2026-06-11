import { NavLink } from 'react-router-dom';
import { LayoutDashboard, UtensilsCrossed, ChefHat, Table2, BarChart3, MessageCircle, LogOut } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import { hasAccess } from '../utils/rolePermissions';

const links = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/orders', icon: UtensilsCrossed, label: 'Orders' },
  { to: '/kitchen', icon: ChefHat, label: 'Kitchen' },
  { to: '/tables', icon: Table2, label: 'Tables' },
  { to: '/reports', icon: BarChart3, label: 'Reports' },
  { to: '/chatbot', icon: MessageCircle, label: 'Chatbot' },
];

export default function Sidebar() {
  const logout = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.user);
  const role = user?.role || '';

  return (
    <aside className="w-64 bg-sidebar text-white min-h-screen flex flex-col">
      <div className="p-6 flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-brand-500 flex items-center justify-center">
          <UtensilsCrossed size={18} className="text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-brand-300 tracking-tight">SmartRestaurant</h1>
          <p className="text-[10px] text-stone-400 uppercase tracking-widest">Management</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-3 mt-2">
        {links.filter(({ to }) => hasAccess(role, to)).map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${isActive ? 'bg-brand-600/20 text-brand-300 shadow-sm border border-brand-700/30' : 'text-stone-400 hover:bg-sidebar-hover hover:text-stone-200'}`}>
            <Icon size={20} />{label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-stone-700/50 mx-4 px-3 py-4">
        <p className="text-sm font-medium text-stone-200">{user?.fullName || 'User'}</p>
        <p className="text-xs text-stone-500">{role || 'Staff'}</p>
      </div>
      <button onClick={logout} className="flex items-center gap-3 px-7 py-4 text-stone-500 hover:text-brand-300 transition-colors duration-200">
        <LogOut size={20} />Logout
      </button>
    </aside>
  );
}