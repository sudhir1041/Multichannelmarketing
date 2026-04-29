import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import ErrorDisplay from '../../components/ErrorDisplay';
import {
  Email,
  Lock,
  Visibility,
  VisibilityOff,
  PersonAdd
} from '@mui/icons-material';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await login(formData.email, formData.password);

      if (result.success && result.needsSubscription) {
        navigate('/subscription-plans');
      } else if (result.success) {
        navigate('/');
      } else {
        setError(result.message || 'Login failed');
      }
    } catch (error) {
      const errorMessage = error.message || 'Login failed. Please check your credentials.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-gradient-to-br from-[#eff7f2] via-[#f7fbf8] to-[#e8f2ec]">
      {/* Decorative background elements (Light Nature theme) */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-400/10 blur-[100px] mix-blend-multiply"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-teal-300/10 blur-[120px] mix-blend-multiply"></div>
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] rounded-full bg-green-300/10 blur-[80px] mix-blend-multiply"></div>
      </div>

      <div className="max-w-md w-full relative z-10 transition-all">
        <div className="bg-white/95 backdrop-blur-2xl rounded-[2.5rem] p-8 sm:p-12 shadow-[0_30px_60px_rgba(20,80,50,0.06)] border border-white relative overflow-hidden">
          {/* Subtle top decoration line */}
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-300 via-green-400 to-emerald-500 opacity-90"></div>

          <div className="text-center mb-10 mt-2">
            <div className="mx-auto flex items-center justify-center transform hover:scale-105 transition-all duration-500 mb-6">
              <img
                src="https://nurserynisarga.in/wp-content/uploads/2021/11/cropped-Nursery_Nisarga_Logo_with_R_150x150-px.webp"
                alt="Nursery Nisarga Admin Logo"
                className="w-auto h-16 sm:h-[4.5rem] object-contain drop-shadow-sm"
              />
            </div>
            <h2 className="text-emerald-800/80 font-bold tracking-[0.2em] uppercase text-xs mb-1">
              Admin Gateway
            </h2>
            <p className="text-slate-400 text-sm font-medium">
              Securely manage your platform
            </p>
          </div>

          {error && (
            <div className="mb-6 relative z-20 animate-[bounce_0.5s_ease-in-out]">
              <ErrorDisplay
                type="error"
                message={error}
                onClose={() => setError('')}
                className="bg-red-50 text-red-600 border border-red-100/50 rounded-2xl shadow-sm text-sm"
              />
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6 relative z-20">
            <div>
              <label className="block text-slate-700 text-sm font-bold mb-2 ml-1">
                Email Address
              </label>
              <div className="relative group">
                <Email className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors duration-300" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50/50 border-2 border-slate-100 rounded-2xl text-slate-800 placeholder-slate-400 hover:border-emerald-100 focus:outline-none focus:border-emerald-400 focus:bg-white transition-all duration-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.01)]"
                  placeholder="admin@example.in"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 text-sm font-bold mb-2 ml-1">
                Password
              </label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors duration-300" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-12 pr-12 py-4 bg-slate-50/50 border-2 border-slate-100 rounded-2xl text-slate-800 placeholder-slate-400 hover:border-emerald-100 focus:outline-none focus:border-emerald-400 focus:bg-white transition-all duration-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.01)]"
                  placeholder="Enter your secure password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-emerald-500 transition-colors duration-300 focus:outline-none p-1 rounded-full hover:bg-emerald-50"
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-emerald-500 to-green-500 text-white py-4 px-6 rounded-2xl font-bold text-lg hover:from-emerald-400 hover:to-green-400 disabled:opacity-50 transform hover:-translate-y-1 active:translate-y-0 transition-all duration-300 shadow-[0_8px_20px_rgba(16,185,129,0.2)] hover:shadow-[0_12px_25px_rgba(16,185,129,0.3)] mt-6 focus:outline-none focus:ring-4 focus:ring-emerald-500/20"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-t-2 border-white"></div>
                  <span>Authenticating...</span>
                </div>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100/80 text-center relative z-20">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-bold transition-all duration-300 group"
            >
              <div className="bg-emerald-50 p-1.5 rounded-full group-hover:bg-emerald-100 transition-colors">
                <PersonAdd className="h-4 w-4 text-emerald-600" />
              </div>
              <span className="border-b border-transparent group-hover:border-emerald-200 transition-colors">Request Admin Access</span>
            </Link>
          </div>
        </div>

        {/* Safe, small footer text outside the card */}
        <p className="text-center text-emerald-900/40 text-[10px] font-bold mt-8 tracking-[0.2em] uppercase">
          © {new Date().getFullYear()} Nursery Nisarga portal
        </p>
      </div>
    </div>
  );
};

export default Login;