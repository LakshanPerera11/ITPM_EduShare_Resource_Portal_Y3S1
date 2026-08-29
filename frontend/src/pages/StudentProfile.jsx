import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User, BookOpen, Calendar, GraduationCap, CheckCircle, Phone } from 'lucide-react';
import api from '../services/api';
import { imageLibrary } from '../utils/visuals';

const StudentProfile = () => {
  const { user, setUser } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    faculty: '',
    academicYear: '',
    semester: '',
    studentId: '',
    contactNumber: '',
  });
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/users/profile');
      setFormData({
        faculty: res.data.faculty || '',
        academicYear: res.data.academicYear || '',
        semester: res.data.semester || '',
        studentId: res.data.studentId || '',
        contactNumber: res.data.contactNumber || ''
      });
    } catch (err) {
      console.error(err);
    }
  };

  const validate = () => {
    let newErrors = {};
    if (!formData.faculty) {
      newErrors.faculty = 'Faculty is required.';
    }
    const year = parseInt(formData.academicYear);
    if (!formData.academicYear || year < 1 || year > 5) {
      newErrors.academicYear = 'Academic Year must be between 1 and 5.';
    }
    if (!['Semester 1', 'Semester 2'].includes(formData.semester)) {
      newErrors.semester = 'Please select a valid semester.';
    }
    const idRegex = /^IT\d{8}$/;
    if (!formData.studentId || !idRegex.test(formData.studentId)) {
      newErrors.studentId = 'Student ID must be format IT12345678.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    if (!validate()) return;
    
    setLoading(true);
    try {
      const res = await api.put('/users/profile', formData);
      setUser(res.data);
      setMsg({ type: 'success', text: 'Profile updated successfully!' });
    } catch (err) {
      const errorMsg = err.response?.data?.errors?.[0]?.msg || err.response?.data?.msg || 'Error updating profile';
      setMsg({ type: 'error', text: errorMsg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-2 md:p-6">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="relative overflow-hidden bg-slate-950 px-8 py-10 text-white">
          <img src={imageLibrary.profile} alt="Student desk with notebook" className="absolute inset-0 h-full w-full object-cover opacity-35" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-teal-950/25" />
          <div className="relative">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm border-2 border-white/50">
              <User size={48} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">{user?.name}'s Profile</h1>
              <p className="text-slate-100 mt-1">{user?.email}</p>
              <span className="inline-block mt-3 px-3 py-1 bg-white/20 rounded-full text-xs font-medium uppercase tracking-wider">
                {user?.role} Access
              </span>
            </div>
          </div>
          </div>
        </div>

        <div className="p-8 border-t border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <GraduationCap className="text-teal-700" />
            Academic Information
          </h2>

          {msg.text && (
            <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 ${msg.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
              {msg.type === 'success' ? <CheckCircle size={20} /> : null}
              {msg.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Student ID</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <User size={18} />
                </div>
                <input
                  type="text"
                  name="studentId"
                  value={formData.studentId}
                  onChange={handleChange}
                  className={`block w-full pl-11 pr-3 py-3 bg-gray-50 border ${errors.studentId ? 'border-red-400 focus:ring-red-500/20' : 'border-gray-200 focus:border-teal-500 focus:ring-teal-500/20'} rounded-xl text-sm transition-all focus:outline-none focus:ring-4`}
                  placeholder="IT12345678"
                />
              </div>
              {errors.studentId && <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.studentId}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Faculty</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <BookOpen size={18} />
                </div>
                <select
                  name="faculty"
                  value={formData.faculty}
                  onChange={handleChange}
                  className={`block w-full pl-11 pr-3 py-3 bg-gray-50 border ${errors.faculty ? 'border-red-400 focus:ring-red-500/20' : 'border-gray-200 focus:border-teal-500 focus:ring-teal-500/20'} rounded-xl text-sm transition-all focus:outline-none focus:ring-4 appearance-none`}
                >
                  <option value="">Select Faculty</option>
                  <option value="Computing">Computing</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Business">Business</option>
                </select>
              </div>
              {errors.faculty && <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.faculty}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Academic Year</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Calendar size={18} />
                </div>
                <input
                  type="number"
                  name="academicYear"
                  value={formData.academicYear}
                  onChange={handleChange}
                  min="1" max="5"
                  className={`block w-full pl-11 pr-3 py-3 bg-gray-50 border ${errors.academicYear ? 'border-red-400 focus:ring-red-500/20' : 'border-gray-200 focus:border-teal-500 focus:ring-teal-500/20'} rounded-xl text-sm transition-all focus:outline-none focus:ring-4`}
                  placeholder="e.g. 3"
                />
              </div>
              {errors.academicYear && <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.academicYear}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Semester</label>
              <div className="flex gap-4 mt-2">
                <label className={`flex-1 flex items-center justify-center py-3 border rounded-xl cursor-pointer transition-all ${formData.semester === 'Semester 1' ? 'bg-teal-50 border-teal-500 text-teal-700 ring-2 ring-teal-500/50' : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'}`}>
                  <input type="radio" name="semester" value="Semester 1" checked={formData.semester === 'Semester 1'} onChange={handleChange} className="sr-only" />
                  <span className="text-sm font-medium">Semester 1</span>
                </label>
                <label className={`flex-1 flex items-center justify-center py-3 border rounded-xl cursor-pointer transition-all ${formData.semester === 'Semester 2' ? 'bg-teal-50 border-teal-500 text-teal-700 ring-2 ring-teal-500/50' : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'}`}>
                  <input type="radio" name="semester" value="Semester 2" checked={formData.semester === 'Semester 2'} onChange={handleChange} className="sr-only" />
                  <span className="text-sm font-medium">Semester 2</span>
                </label>
              </div>
              {errors.semester && <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.semester}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Contact Number</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Phone size={18} />
                </div>
                <input
                  type="text"
                  name="contactNumber"
                  value={formData.contactNumber}
                  onChange={handleChange}
                  className="block w-full pl-11 pr-3 py-3 bg-gray-50 border border-gray-200 focus:border-teal-500 focus:ring-teal-500/20 rounded-xl text-sm transition-all focus:outline-none focus:ring-4"
                  placeholder="+94 77 123 4567"
                />
              </div>
            </div>

            <div className="md:col-span-2 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-lg shadow-teal-500/20 text-sm font-bold text-white bg-teal-700 hover:bg-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-500/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed transform active:scale-[0.98]"
              >
                {loading ? 'Saving Changes...' : 'Save Profile Information'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;
