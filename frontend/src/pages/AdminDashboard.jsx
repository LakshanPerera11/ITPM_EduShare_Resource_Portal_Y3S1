import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Shield, Users, LogOut } from 'lucide-react';
import { imageLibrary } from '../utils/visuals';

const AdminDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#f5f7fb] p-8">
      <div className="max-w-5xl mx-auto">
        <div className="relative mb-8 overflow-hidden rounded-[1.5rem] bg-slate-950 p-8 text-white shadow-xl shadow-slate-200">
          <img src={imageLibrary.admin} alt="Workspace desks" className="absolute inset-0 h-full w-full object-cover opacity-35" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-teal-950/20" />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Shield className="text-teal-300" size={32} />
              Admin Control Panel
            </h1>
            <p className="text-slate-200 mt-1">Welcome, System Administrator {user?.name || user?.fullName}</p>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 bg-white text-slate-800 rounded-lg hover:bg-slate-100 transition-colors shadow-sm font-medium">
            <LogOut size={18} />
            Sign Out
          </button>
          </div>
        </div>

        <div className="bg-white p-12 rounded-2xl shadow-sm border border-gray-100 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-teal-50 mb-6">
            <Users className="text-teal-700 w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Role Protection Verified</h2>
          <p className="text-gray-500 max-w-md mx-auto">
            You have successfully accessed the admin dashboard. This proves the role-based routing and JWT token verification are functioning correctly for Sprint 1.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
