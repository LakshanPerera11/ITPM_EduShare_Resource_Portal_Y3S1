import { useContext, useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, DollarSign, Star, FolderOpen } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { imageLibrary } from '../utils/visuals';

const StudentDashboard = () => {
  const { user } = useContext(AuthContext);
  const [overview, setOverview] = useState({
    cards: {
      totalDownloads: 0,
      totalEarnings: 0,
      activeResources: 0,
      averageRating: 0,
    },
    monthlyDownloads: [],
    monthlyEarnings: [],
    recentActivities: [],
  });

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const res = await api.get('/dashboard/overview');
        const payload = res.data;
        setOverview({
          ...payload,
          cards: {
            totalDownloads: payload.cards?.totalDownloads || 0,
            totalEarnings: payload.cards?.totalEarnings || 0,
            activeResources: payload.cards?.activeResources || payload.cards?.courses || 0,
            averageRating: payload.cards?.averageRating || 0,
          },
        });
      } catch (error) {
        console.error(error);
      }
    };

    fetchOverview();
  }, []);

  const cards = useMemo(
    () => [
      {
        title: 'Total Downloads',
        value: overview.cards.totalDownloads,
        icon: Download,
        tone: 'bg-teal-100 text-teal-700',
      },
      {
        title: 'Earnings',
        value: `$${overview.cards.totalEarnings.toFixed(2)}`,
        icon: DollarSign,
        tone: 'bg-emerald-100 text-emerald-700',
      },
      {
        title: 'Active Resources',
        value: overview.cards.activeResources,
        icon: FolderOpen,
        tone: 'bg-amber-100 text-amber-700',
      },
      {
        title: 'Average Rating',
        value: `${overview.cards.averageRating.toFixed(1)} / 5`,
        icon: Star,
        tone: 'bg-indigo-100 text-indigo-700',
      },
    ],
    [overview.cards]
  );

  return (
    <section className="space-y-6">
      <div className="relative overflow-hidden rounded-[1.5rem] border border-slate-200 bg-slate-950 p-6 text-white shadow-xl shadow-slate-200 md:p-8">
        <img src={imageLibrary.dashboard} alt="Laptop with study materials" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-teal-950/25" />
        <div className="relative max-w-2xl">
          <p className="text-xs uppercase tracking-[0.3em] text-teal-200">Welcome Back</p>
          <h2 className="mt-2 text-2xl font-black md:text-4xl">{user?.name || 'Student'} Dashboard</h2>
          <p className="mt-3 text-sm leading-6 text-slate-100">
            Track downloads, earnings, resources, and ratings from one connected workspace.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article key={card.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-500">{card.title}</p>
                <span className={`grid h-10 w-10 place-items-center rounded-xl ${card.tone}`}>
                  <Icon size={18} />
                </span>
              </div>
              <p className="mt-3 text-3xl font-black text-slate-900">{card.value}</p>
            </article>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-lg font-extrabold text-slate-900">Monthly Downloads</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overview.monthlyDownloads}>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#dbe7e4" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#0f766e" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-lg font-extrabold text-slate-900">Earnings Growth</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={overview.monthlyEarnings}>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#dbe7e4" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Line dataKey="value" stroke="#d97706" strokeWidth={3} dot={{ fill: '#d97706', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>

      <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="text-lg font-extrabold text-slate-900">Recent Activities</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Resource</th>
                <th className="px-5 py-3">Course</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Downloads</th>
              </tr>
            </thead>
            <tbody>
              {overview.recentActivities.map((activity) => (
                <tr key={activity.id} className="border-t border-slate-100">
                  <td className="px-5 py-3 font-semibold text-slate-800">{activity.title}</td>
                  <td className="px-5 py-3 text-slate-600">{activity.course}</td>
                  <td className="px-5 py-3">
                    <span className="rounded bg-teal-100 px-2 py-0.5 text-xs font-bold text-teal-700">
                      {activity.type}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-slate-600">{activity.downloads}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
};

export default StudentDashboard;
