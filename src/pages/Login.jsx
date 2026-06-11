import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UtensilsCrossed } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import toast from 'react-hot-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch {
      toast.error('Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900 relative overflow-hidden">
      {/* Restaurant pattern background */}
      <div className="absolute inset-0 opacity-100" style={{ backgroundImage: 'url(/restaurant-pattern.svg)', backgroundRepeat: 'repeat', backgroundSize: '400px 400px' }} />
      {/* Decorative glow elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-72 h-72 rounded-full bg-brand-500/15 blur-3xl" />
        <div className="absolute bottom-20 right-20 w-96 h-96 rounded-full bg-brand-600/10 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-brand-500/5 blur-3xl" />
      </div>

      <form onSubmit={handleSubmit} className="relative bg-white/95 backdrop-blur-sm p-10 rounded-2xl shadow-2xl w-full max-w-sm border border-stone-200">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-xl bg-brand-500 flex items-center justify-center mb-4 shadow-lg shadow-brand-500/30">
            <UtensilsCrossed size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-stone-800">SmartRestaurant</h1>
          <p className="text-sm text-stone-500 mt-1">Staff Management Portal</p>
        </div>

        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          className="w-full border border-stone-200 rounded-lg px-4 py-3 mb-3 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent bg-stone-50 text-stone-800 placeholder:text-stone-400 transition"
          required
        />
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          type="password"
          placeholder="Password"
          className="w-full border border-stone-200 rounded-lg px-4 py-3 mb-5 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent bg-stone-50 text-stone-800 placeholder:text-stone-400 transition"
          required
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-brand-500 hover:bg-brand-600 text-white py-3 rounded-lg font-semibold disabled:opacity-50 transition-all duration-200 shadow-lg shadow-brand-500/25 hover:shadow-brand-600/30"
        >
          {loading ? 'Logging in...' : 'Sign In'}
        </button>
      </form>
    </div>
  );
}