import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Lock, Mail, Loader2, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isExpired = searchParams.get('expired') === 'true';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);

    if (result.success) {
      navigate('/admin');
    } else {
      setError(result.error);
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-neutral-950 px-4">
      {/* Background Glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-boutique-gold/10 blur-3xl"></div>
        <div className="absolute -bottom-45 -right-40 w-96 h-96 rounded-full bg-neutral-800/40 blur-3xl"></div>
      </div>

      <div className="relative w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl p-8 shadow-2xl animate-slide-up">
        
        {/* Go back to store link */}
        <Link to="/" className="inline-flex items-center space-x-2 text-xs text-neutral-400 hover:text-white transition-colors mb-8">
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Boutique Store</span>
        </Link>

        {/* Title */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-playfair font-bold text-white tracking-widest uppercase">
            Admin Log In
          </h2>
          <p className="text-sm text-neutral-400 mt-2 font-light">
            Elegance Boutique Administration System
          </p>
        </div>

        {/* Info alerts */}
        {isExpired && (
          <div className="mb-6 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/25 text-yellow-300 text-xs leading-normal">
            Your login session has expired. Please authenticate again.
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/25 text-red-400 text-xs leading-normal">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest text-neutral-400 mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@elegance.com"
                className="w-full bg-neutral-950 border border-neutral-800 text-white placeholder-neutral-600 rounded-lg py-3 pl-11 pr-4 text-sm focus:outline-none focus:border-boutique-gold transition-colors duration-200"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest text-neutral-400 mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-neutral-950 border border-neutral-800 text-white placeholder-neutral-600 rounded-lg py-3 pl-11 pr-4 text-sm focus:outline-none focus:border-boutique-gold transition-colors duration-200"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2 py-3 bg-white text-neutral-950 font-semibold text-sm uppercase tracking-widest rounded-lg hover:bg-boutique-gold hover:text-white transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-neutral-950" />
                <span>Authenticating...</span>
              </>
            ) : (
              <span>Access Dashboard</span>
            )}
          </button>
        </form>

        {/* Demo Credentials Tip */}
        <div className="mt-8 pt-6 border-t border-neutral-800 text-center">
          <p className="text-xs text-neutral-500 leading-normal">
            For demonstration, register an admin user via API or database, then sign in here.
          </p>
        </div>

      </div>
    </div>
  );
};

export default Login;
