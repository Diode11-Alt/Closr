import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        {/* Logo & Title */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-3 mb-6">
            <img src="/logo.png" alt="Closr" className="h-12 w-12 object-contain" />
            <span className="text-4xl font-black text-on-surface tracking-tighter">Closr</span>
          </div>
          <p className="text-on-surface-variant text-lg">Welcome back to your sanctuary</p>
        </div>

        {/* Login Form */}
        <div className="bg-surface-container-lowest rounded-3xl p-8 shadow-[0px_12px_32px_rgba(43,52,55,0.06)] border border-outline-variant/10">
          {error && (
            <div className="mb-6 p-3 bg-error-container/20 text-on-error-container rounded-xl text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-on-surface mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/20 rounded-xl text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all placeholder:text-on-surface-variant/50"
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-semibold text-on-surface">Password</label>
                <Link to="/forgot-password" size="small" className="text-xs text-primary font-bold hover:underline">Forgot your password?</Link>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/20 rounded-xl text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all placeholder:text-on-surface-variant/50"
                placeholder="••••••••"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary text-on-primary rounded-xl font-bold text-sm shadow-md hover:shadow-lg active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Entering sanctuary...' : 'Sign In'}
            </button>
          </form>
        </div>

        <p className="text-center mt-8 text-on-surface-variant text-sm">
          New here?{' '}
          <Link to="/register" className="text-primary font-semibold hover:underline">Create your sanctuary</Link>
        </p>

        {/* Footer */}
        <p className="text-center mt-6 text-on-surface-variant/60 text-xs font-medium">
          Made By{' '}
          <a href="https://visionkc.com.np" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-semibold">
            Vision
          </a>
        </p>
      </div>
    </div>
  );
}
