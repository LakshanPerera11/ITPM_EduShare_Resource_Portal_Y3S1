import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Mail, Lock, User, Shield, CheckCircle, GraduationCap } from 'lucide-react';
import { imageLibrary } from '../utils/visuals';

const Register = () => {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    terms: false,
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    const trimmedName = formData.name.trim();
    if (!trimmedName || trimmedName.length < 3 || trimmedName.length > 60) {
      newErrors.name = 'Name must be between 3 and 60 characters.';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }
    const pwdRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[^a-zA-Z0-9]).{8,}$/;
    if (!formData.password || !pwdRegex.test(formData.password)) {
      newErrors.password = 'Password must be min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char.';
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.';
    }
    if (!['student', 'admin'].includes(formData.role)) {
      newErrors.role = 'Invalid role selected.';
    }
    if (!formData.terms) {
      newErrors.terms = 'You must accept the Terms and Conditions.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const finalValue = type === 'checkbox' ? checked : value;
    setFormData({ ...formData, [name]: name === 'email' ? finalValue.toLowerCase() : finalValue });
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    setLoading(true);
    try {
      const { name, email, password, role } = formData;
      await register({ name: name.trim(), email: email.trim(), password, role });
      navigate(role === 'admin' ? '/admin/dashboard' : '/dashboard');
    } catch (err) {
      setApiError(err.response?.data?.msg || err.response?.data?.errors?.[0]?.msg || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-[#f5f7fb] lg:grid-cols-[0.9fr_1.1fr]">
      <section className="relative hidden overflow-hidden bg-slate-950 lg:block">
        <img src={imageLibrary.register} alt="Students working together" className="absolute inset-0 h-full w-full object-cover opacity-75" />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/80 via-teal-950/45 to-amber-900/30" />
        <div className="relative z-10 flex h-full flex-col justify-between p-12 text-white">
          <Link to="/login" className="text-2xl font-black tracking-tight">EduShare</Link>
          <div className="max-w-lg">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur">
              <GraduationCap size={16} />
              Build your learning profile
            </div>
            <h1 className="text-5xl font-black leading-tight">Share knowledge with a campus that moves faster together.</h1>
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center p-4 sm:p-8">
        <div className="max-w-xl w-full bg-white rounded-[1.5rem] shadow-xl shadow-slate-200/80 overflow-hidden p-8 transition-all duration-300 hover:shadow-2xl">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Create your account</h2>
            <p className="text-gray-500 mt-2 text-sm">Join EduShare today</p>
          </div>

          {apiError && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm rounded-r-md">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Full Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <User size={18} />
                </div>
                <input type="text" name="name" value={formData.name} onChange={handleChange} className={`block w-full pl-10 pr-3 py-2.5 bg-gray-50 border ${errors.name ? 'border-red-400 focus:ring-red-500' : 'border-gray-200 focus:ring-teal-500'} rounded-xl text-sm transition-colors focus:outline-none focus:ring-2 focus:border-transparent`} placeholder="John Doe" />
              </div>
              {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Mail size={18} />
                </div>
                <input type="email" name="email" value={formData.email} onChange={handleChange} className={`block w-full pl-10 pr-3 py-2.5 bg-gray-50 border ${errors.email ? 'border-red-400 focus:ring-red-500' : 'border-gray-200 focus:ring-teal-500'} rounded-xl text-sm transition-colors focus:outline-none focus:ring-2 focus:border-transparent`} placeholder="johndoe@university.edu" />
              </div>
              {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Role</label>
              <div className="flex gap-4">
                <label className={`flex-1 flex items-center justify-center py-2.5 border rounded-xl cursor-pointer transition-all ${formData.role === 'student' ? 'bg-teal-50 border-teal-500 text-teal-700 ring-1 ring-teal-500' : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'}`}>
                  <input type="radio" name="role" value="student" checked={formData.role === 'student'} onChange={handleChange} className="sr-only" />
                  <span className="text-sm font-medium">Student</span>
                </label>
                <label className={`flex-1 flex items-center justify-center py-2.5 border rounded-xl cursor-pointer transition-all ${formData.role === 'admin' ? 'bg-teal-50 border-teal-500 text-teal-700 ring-1 ring-teal-500' : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'}`}>
                  <input type="radio" name="role" value="admin" checked={formData.role === 'admin'} onChange={handleChange} className="sr-only" />
                  <div className="flex items-center gap-2">
                    <Shield size={16} />
                    <span className="text-sm font-medium">Admin</span>
                  </div>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Lock size={18} />
                  </div>
                  <input type="password" name="password" value={formData.password} onChange={handleChange} className={`block w-full pl-10 pr-3 py-2.5 bg-gray-50 border ${errors.password ? 'border-red-400 focus:ring-red-500' : 'border-gray-200 focus:ring-teal-500'} rounded-xl text-sm transition-colors focus:outline-none focus:ring-2 focus:border-transparent`} placeholder="Password" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Confirm Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <CheckCircle size={18} />
                  </div>
                  <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} className={`block w-full pl-10 pr-3 py-2.5 bg-gray-50 border ${errors.confirmPassword ? 'border-red-400 focus:ring-red-500' : 'border-gray-200 focus:ring-teal-500'} rounded-xl text-sm transition-colors focus:outline-none focus:ring-2 focus:border-transparent`} placeholder="Password" />
                </div>
              </div>
            </div>
            {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
            {errors.confirmPassword && <p className="mt-1 text-xs text-red-500">{errors.confirmPassword}</p>}

            <div className="flex items-start">
              <div className="flex items-center h-5">
                <input id="terms" name="terms" type="checkbox" checked={formData.terms} onChange={handleChange} className="w-4 h-4 text-teal-700 bg-gray-100 border-gray-300 rounded focus:ring-teal-500" />
              </div>
              <label htmlFor="terms" className="ml-2 text-sm text-gray-600">
                I agree to the <button type="button" className="font-medium text-teal-700 hover:text-teal-600 hover:underline">Terms and Conditions</button>
              </label>
            </div>
            {errors.terms && <p className="mt-1 text-xs text-red-500">{errors.terms}</p>}

            <button type="submit" disabled={loading} className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-all disabled:opacity-70 disabled:cursor-not-allowed transform active:scale-[0.98]">
              {loading ? 'Creating account...' : 'Sign up'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-teal-700 hover:text-teal-600 hover:underline transition-all">
              Log in
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
};

export default Register;
