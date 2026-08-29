import { useEffect, useState } from 'react';
import { DollarSign, TrendingUp, Wallet, BadgeCheck } from 'lucide-react';
import api from '../services/api';
import { imageLibrary } from '../utils/visuals';

const Earnings = () => {
  const [overview, setOverview] = useState({
    cards: {
      totalEarnings: 0,
    },
    monthlyEarnings: [],
  });

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const res = await api.get('/dashboard/overview');
        setOverview({
          cards: {
            totalEarnings: res.data.cards?.totalEarnings || 0,
          },
          monthlyEarnings: res.data.monthlyEarnings || [],
        });
      } catch (error) {
        console.error(error);
      }
    };

    fetchOverview();
  }, []);

  const lastMonth = overview.monthlyEarnings.at(-1)?.value || 0;
  const previousMonth = overview.monthlyEarnings.at(-2)?.value || 0;
  const growth = previousMonth ? ((lastMonth - previousMonth) / previousMonth) * 100 : 0;

  return (
    <section className="space-y-6">
      <div className="relative overflow-hidden rounded-[1.5rem] border border-slate-200 bg-slate-950 p-6 shadow-xl shadow-slate-200 md:p-8">
        <img src={imageLibrary.earnings} alt="Financial notes and calculator" className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-emerald-950/20" />
        <div className="relative max-w-2xl text-white">
          <h2 className="text-2xl font-black md:text-3xl">Earnings</h2>
          <p className="mt-2 text-sm leading-6 text-slate-100">
            Track your total revenue, monthly growth, and monetization progress.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-500">
            <DollarSign size={16} className="text-emerald-700" />
            Total Earnings
          </p>
          <p className="mt-2 text-3xl font-black text-slate-900">${overview.cards.totalEarnings.toFixed(2)}</p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-500">
            <Wallet size={16} className="text-teal-700" />
            This Month
          </p>
          <p className="mt-2 text-3xl font-black text-slate-900">${lastMonth.toFixed(2)}</p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-500">
            <TrendingUp size={16} className="text-amber-700" />
            Monthly Growth
          </p>
          <p className="mt-2 text-3xl font-black text-slate-900">{growth.toFixed(1)}%</p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-500">
            <BadgeCheck size={16} className="text-indigo-700" />
            Monetization Status
          </p>
          <p className="mt-2 text-xl font-black text-teal-700">Active</p>
        </article>
      </div>
    </section>
  );
};

export default Earnings;
