import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  TrendingUp, 
  Wallet, 
  ArrowUpRight, 
  ArrowDownRight, 
  DollarSign,
  PieChart as PieIcon,
  BarChart3,
  LineChart as LineIcon
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  PieChart,
  Cell,
  Pie
} from 'recharts';

export default function DashboardHome() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await api.get('/dashboard/stats');
      setData(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        {/* Page title skeleton */}
        <div className="h-8 w-48 bg-slate-200 dark:bg-slate-700 animate-pulse rounded-lg"></div>

        {/* Cards skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-6 space-y-4 shadow-sm animate-pulse">
              <div className="flex justify-between items-center">
                <div className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded"></div>
                <div className="h-8 w-8 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
              </div>
              <div className="h-8 w-32 bg-slate-200 dark:bg-slate-700 rounded"></div>
            </div>
          ))}
        </div>

        {/* Charts skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-[350px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-6 shadow-sm animate-pulse"></div>
          <div className="h-[350px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-6 shadow-sm animate-pulse"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 text-red-600 dark:text-red-400 p-6 rounded-2xl flex flex-col items-center gap-4">
        <p className="font-semibold">{error}</p>
        <button 
          onClick={fetchStats}
          className="bg-red-600 dark:bg-red-500 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-red-700 transition"
        >
          Try Again
        </button>
      </div>
    );
  }

  const { stats, charts } = data;

  const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#3b82f6', '#14b8a6'];

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(val);
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Overview</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Monitor your financial top-ups, asset investments, and dividend cash flows.
        </p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Investment Card */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition duration-200 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full translate-x-8 -translate-y-8 group-hover:scale-125 transition duration-300"></div>
          <div className="flex justify-between items-start">
            <span className="text-sm font-semibold text-slate-400 dark:text-slate-500">Total Investment</span>
            <div className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-xl">
              <Wallet size={18} />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold text-slate-800 dark:text-white">
              {formatCurrency(stats.total_investment)}
            </div>
            <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">Cumulative cash additions</div>
          </div>
        </div>

        {/* Total Spending Card */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition duration-200 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full translate-x-8 -translate-y-8 group-hover:scale-125 transition duration-300"></div>
          <div className="flex justify-between items-start">
            <span className="text-sm font-semibold text-slate-400 dark:text-slate-500">Total Spending</span>
            <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <ArrowDownRight size={18} />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold text-slate-800 dark:text-white">
              {formatCurrency(stats.total_spending)}
            </div>
            <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">Sum of share purchases</div>
          </div>
        </div>

        {/* Earnings Card */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition duration-200 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full translate-x-8 -translate-y-8 group-hover:scale-125 transition duration-300"></div>
          <div className="flex justify-between items-start">
            <span className="text-sm font-semibold text-slate-400 dark:text-slate-500">Total Earnings</span>
            <div className="p-2 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 rounded-xl">
              <ArrowUpRight size={18} />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold text-slate-800 dark:text-white">
              {formatCurrency(stats.earnings)}
            </div>
            <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">Dividends yield collected</div>
          </div>
        </div>

        {/* Cash Balance Card */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition duration-200 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full translate-x-8 -translate-y-8 group-hover:scale-125 transition duration-300"></div>
          <div className="flex justify-between items-start">
            <span className="text-sm font-semibold text-slate-400 dark:text-slate-500">Cash Balance</span>
            <div className="p-2 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 rounded-xl">
              <DollarSign size={18} />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold text-slate-800 dark:text-white">
              {formatCurrency(stats.cash_balance)}
            </div>
            <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">Ready to be invested</div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Growth Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-6 shadow-sm flex flex-col">
          <div className="flex items-center gap-2 mb-6">
            <LineIcon size={18} className="text-slate-400" />
            <h3 className="font-bold text-slate-800 dark:text-white">Investment Growth Over Time</h3>
          </div>
          <div className="flex-1 h-[300px] w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.growth}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-700/50" />
                <XAxis dataKey="date" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" tickFormatter={(v) => `$${v}`} />
                <Tooltip 
                  formatter={(v) => formatCurrency(v)} 
                  contentStyle={{ backgroundColor: 'rgb(30, 41, 59)', border: 'none', borderRadius: '8px', color: '#fff' }}
                />
                <Area type="monotone" dataKey="value" stroke="#2563eb" fillOpacity={1} fill="url(#colorValue)" name="Invested Capital" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Distribution Chart */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-6 shadow-sm flex flex-col">
          <div className="flex items-center gap-2 mb-6">
            <PieIcon size={18} className="text-slate-400" />
            <h3 className="font-bold text-slate-800 dark:text-white">Portfolio Distribution</h3>
          </div>
          <div className="flex-1 h-[250px] w-full flex items-center justify-center text-xs relative">
            {charts.distribution.length === 0 ? (
              <div className="text-slate-400 dark:text-slate-500 text-center">
                No share holdings to display. Buy shares to view distribution.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.distribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {charts.distribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(v) => formatCurrency(v)}
                    contentStyle={{ backgroundColor: 'rgb(30, 41, 59)', border: 'none', borderRadius: '8px', color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
            {charts.distribution.length > 0 && (
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-xs text-slate-400 font-semibold">Holdings</span>
                <span className="text-base font-bold text-slate-700 dark:text-slate-200">{charts.distribution.length}</span>
              </div>
            )}
          </div>
          {/* Custom legend */}
          <div className="mt-4 max-h-[100px] overflow-y-auto space-y-1">
            {charts.distribution.map((entry, index) => (
              <div key={entry.name} className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                  <span className="text-slate-600 dark:text-slate-300 font-medium truncate max-w-[120px]">{entry.name}</span>
                </div>
                <span className="text-slate-800 dark:text-white font-bold">{formatCurrency(entry.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Spending vs Earnings Chart */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-6 shadow-sm flex flex-col">
        <div className="flex items-center gap-2 mb-6">
          <BarChart3 size={18} className="text-slate-400" />
          <h3 className="font-bold text-slate-800 dark:text-white">Spending vs. Earnings (Last 6 Months)</h3>
        </div>
        <div className="h-[300px] w-full text-xs">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={charts.spending_vs_earnings}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-700/50" />
              <XAxis dataKey="month" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" tickFormatter={(v) => `$${v}`} />
              <Tooltip 
                formatter={(v) => formatCurrency(v)}
                contentStyle={{ backgroundColor: 'rgb(30, 41, 59)', border: 'none', borderRadius: '8px', color: '#fff' }}
              />
              <Legend />
              <Bar dataKey="spending" fill="#ef4444" name="Spending (Buys)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="earnings" fill="#10b981" name="Earnings (Dividends)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
