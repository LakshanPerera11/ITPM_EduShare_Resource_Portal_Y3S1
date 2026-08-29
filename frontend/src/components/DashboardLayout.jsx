import { useContext, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChartColumnIncreasing,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShoppingCart,
  UserRound,
  WalletCards,
  X,
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/profile', label: 'Profile', icon: UserRound },
  { to: '/resources', label: 'My Resources', icon: FolderOpen },
  { to: '/earnings', label: 'Earnings', icon: WalletCards },
  { to: '/analytics', label: 'Analytics', icon: ChartColumnIncreasing },
  { to: '/cart', label: 'Cart', icon: ShoppingCart },
];

const DashboardLayout = () => {
  const [open, setOpen] = useState(false);
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const pageTitle = useMemo(() => {
    const match = navItems.find((item) => item.to === location.pathname);
    return match?.label || 'Dashboard';
  }, [location.pathname]);

  const onLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <div className="fixed inset-0 -z-10 bg-[linear-gradient(135deg,_#f8fafc_0%,_#eef6f6_48%,_#f7f2ea_100%)]" />

      <aside
        className={`fixed top-0 left-0 z-40 h-full w-72 transform bg-slate-950 text-slate-100 shadow-2xl transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <Link to={user?.role === 'admin' ? '/admin/dashboard' : '/dashboard'} className="text-2xl font-black tracking-tight text-white">
            EduShare
          </Link>
          <button onClick={() => setOpen(false)} className="lg:hidden">
            <X size={20} />
          </button>
        </div>

        <nav className="space-y-2 px-4 py-6">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-white text-slate-950 shadow-lg shadow-teal-950/20'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon size={18} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="absolute bottom-0 w-full border-t border-white/10 p-4">
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/20"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {open ? (
        <button
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setOpen(false)}
          aria-label="Close sidebar"
        />
      ) : null}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
          <div className="mx-auto flex h-20 max-w-7xl items-center gap-4 px-4 md:px-6">
            <button className="rounded-lg p-2 hover:bg-teal-50 lg:hidden" onClick={() => setOpen(true)}>
              <Menu size={20} />
            </button>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-teal-600">Student Workspace</p>
              <h1 className="text-lg font-bold text-slate-950">{pageTitle}</h1>
            </div>

            <div className="ml-auto flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm md:flex">
                <Search size={16} className="text-teal-500" />
                <input
                  type="text"
                  placeholder="Search resources..."
                  className="w-56 bg-transparent text-sm outline-none"
                />
              </div>

              <button className="relative rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm hover:bg-teal-50">
                <Bell size={18} className="text-slate-700" />
                <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-amber-400" />
              </button>

              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1 pr-3 shadow-sm">
                <div className="grid h-9 w-9 place-items-center rounded-lg bg-teal-100 font-bold text-teal-800">
                  {(user?.name || 'U').slice(0, 1).toUpperCase()}
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-semibold leading-tight text-slate-950">{user?.name || 'User'}</p>
                  <p className="text-xs text-teal-600 capitalize">{user?.role || 'student'}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
