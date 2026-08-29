import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Mail, Lock, ArrowRight, Sparkles } from 'lucide-react';
import heroImage from '../assets/hero.png';
import { imageLibrary } from '../utils/visuals';

const quickTestAccounts = {
  admin: {
    email: 'admin@edushare.com',
    password: 'Admin@123',
  },
  student: {
    email: 'student@edushare.com',
    password: 'Student@123',
  },
};

const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    const normalizedEmail = formData.email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!normalizedEmail || !emailRegex.test(normalizedEmail)) {
      newErrors.email = 'Please enter a valid email address.';
    }
    if (!formData.password || formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: name === 'email' ? value.trimStart() : value });
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    setLoading(true);
    try {
      const { email, password } = formData;
      const data = await login(email.trim().toLowerCase(), password);
      navigate(data.user?.role === 'admin' ? '/admin/dashboard' : '/dashboard');
    } catch (err) {
      setApiError(err.response?.data?.msg || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillQuickAccount = (role) => {
    setFormData(quickTestAccounts[role]);
    setErrors({});
    setApiError('');
  };

  return (
    <div className="grid min-h-screen bg-[#f5f7fb] lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-slate-950 lg:block">
        <img src={imageLibrary.auth} alt="Students collaborating around laptops" className="absolute inset-0 h-full w-full object-cover opacity-75" />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/85 via-slate-950/45 to-teal-900/35" />
        <div className="relative z-10 flex h-full flex-col justify-between p-12 text-white">
          <Link to="/login" className="text-2xl font-black tracking-tight">EduShare</Link>
          <div className="max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur">
              <Sparkles size={16} />
              Learn, share, earn
            </div>
            <h1 className="text-5xl font-black leading-tight">A brighter workspace for campus resources.</h1>
            <p className="mt-5 text-base leading-7 text-slate-100">
              Sign in to manage notes, past papers, analytics, and purchases from one focused student hub.
            </p>
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md rounded-[1.5rem] border border-white bg-white/90 p-7 shadow-2xl shadow-slate-200/80 backdrop-blur md:p-8">
          <div className="mb-8 overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 lg:hidden">
            <img src={heroImage} alt="EduShare learning illustration" className="h-36 w-full object-cover" />
          </div>
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-teal-100 mb-4 shadow-inner">
              <Lock className="w-8 h-8 text-teal-700" />
            </div>
            <h2 className="text-3xl font-bold font-sans text-gray-900 tracking-tight">Welcome back</h2>
            <p className="text-gray-500 mt-2 text-sm">Please enter your details to sign in.</p>
          </div>

          {apiError && (
            <div className="mb-6 p-4 bg-red-50/80 border-l-4 border-red-500 text-red-700 text-sm rounded-r-md backdrop-blur-sm shadow-sm">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-teal-500 transition-colors">
                  <Mail size={18} />
                </div>
                <input type="email" name="email" value={formData.email} onChange={handleChange} className={`block w-full pl-11 pr-3 py-3 bg-white/50 border ${errors.email ? 'border-red-400 focus:ring-red-500/20' : 'border-gray-200 focus:border-teal-500 focus:ring-teal-500/20'} rounded-xl text-sm transition-all focus:outline-none focus:ring-4 shadow-sm`} placeholder="Enter your email" />
              </div>
              {errors.email && <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.email}</p>}
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-sm font-semibold text-gray-700">Password</label>
                <button type="button" className="text-xs font-medium text-teal-700 hover:text-teal-600 hover:underline transition-colors">
                  Forgot password?
                </button>
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-teal-500 transition-colors">
                  <Lock size={18} />
                </div>
                <input type="password" name="password" value={formData.password} onChange={handleChange} className={`block w-full pl-11 pr-3 py-3 bg-white/50 border ${errors.password ? 'border-red-400 focus:ring-red-500/20' : 'border-gray-200 focus:border-teal-500 focus:ring-teal-500/20'} rounded-xl text-sm transition-all focus:outline-none focus:ring-4 shadow-sm`} placeholder="Password" />
              </div>
              {errors.password && <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.password}</p>}
            </div>

            <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-lg shadow-teal-500/20 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-500/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed transform active:scale-95">
              {loading ? 'Signing in...' : 'Sign in'}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-600">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-teal-700 hover:text-teal-800 hover:underline transition-all shadow-sm">
              Sign up now
            </Link>
          </p>

          <div className="mt-6 rounded-xl border border-teal-100 bg-teal-50/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-800">Quick test accounts</p>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button type="button" onClick={() => fillQuickAccount('admin')} className="rounded-lg border border-teal-200 bg-white px-3 py-2 text-left text-xs text-gray-700 hover:border-teal-400 hover:bg-teal-50 transition-colors">
                <span className="block font-semibold text-teal-700">Admin</span>
                <span className="block truncate">admin@edushare.com</span>
                <span className="block">Admin@123</span>
              </button>

              <button type="button" onClick={() => fillQuickAccount('student')} className="rounded-lg border border-teal-200 bg-white px-3 py-2 text-left text-xs text-gray-700 hover:border-teal-400 hover:bg-teal-50 transition-colors">
                <span className="block font-semibold text-teal-700">Student</span>
                <span className="block truncate">student@edushare.com</span>
                <span className="block">Student@123</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Login;
