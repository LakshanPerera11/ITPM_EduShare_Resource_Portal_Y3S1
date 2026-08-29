import { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, DollarSign, FolderOpen, Star } from 'lucide-react';
import api from '../services/api';
import { imageLibrary } from '../utils/visuals';

const Analytics = () => {
  const [overview, setOverview] = useState({
    monthlyDownloads: [],
    monthlyEarnings: [],
    cards: {
      totalDownloads: 0,
      totalEarnings: 0,
      activeResources: 0,
      averageRating: 0,
    },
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

  return (
    <section className="space-y-6">
      <div className="relative overflow-hidden rounded-[1.5rem] border border-slate-200 bg-slate-950 p-6 shadow-xl shadow-slate-200 md:p-8">
        <img src={imageLibrary.analytics} alt="Analytics dashboard on a laptop" className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-teal-950/20" />
        <div className="relative max-w-2xl text-white">
          <h2 className="text-2xl font-black md:text-3xl">Performance Analytics</h2>
          <p className="mt-2 text-sm leading-6 text-slate-100">
            Visualize monthly downloads and earnings growth from your student workspace.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-500"><Download size={16} className="text-teal-700" />Total Downloads</p>
          <p className="mt-2 text-3xl font-black text-slate-900">{overview.cards.totalDownloads}</p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-500"><DollarSign size={16} className="text-emerald-700" />Total Earnings</p>
          <p className="mt-2 text-3xl font-black text-slate-900">${overview.cards.totalEarnings.toFixed(2)}</p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-500"><FolderOpen size={16} className="text-amber-700" />Active Resources</p>
          <p className="mt-2 text-3xl font-black text-slate-900">{overview.cards.activeResources}</p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-500"><Star size={16} className="text-indigo-700" />Average Rating</p>
          <p className="mt-2 text-3xl font-black text-slate-900">{overview.cards.averageRating.toFixed(1)} / 5</p>
        </article>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-lg font-extrabold text-slate-900">Monthly Downloads</h3>
          <div className="h-80">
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
          <h3 className="mb-4 text-lg font-extrabold text-slate-900">Monthly Earnings</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={overview.monthlyEarnings}>
                <defs>
                  <linearGradient id="earningsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#d97706" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#d97706" stopOpacity={0.06} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#dbe7e4" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="value" stroke="#d97706" fill="url(#earningsGradient)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>
    </section>
  );
};

export default Analytics;
