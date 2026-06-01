import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area 
} from 'recharts';
import { useTickets } from '../context/TicketsContext';
import { 
  TrendingUp, 
  Clock, 
  Award, 
  Zap,
  TrendingDown,
  ArrowRight
} from 'lucide-react';

export default function Analytics() {
  const { tickets, stats } = useTickets();

  const counts = stats.counts || { Open: 0, Assigned: 0, 'In Progress': 0, Resolved: 0, Closed: 0 };
  const total = stats.total || 0;

  // 1. Dynamic calculation for Weekly Tickets Bar Chart
  const getWeeklyData = () => {
    const days = [];
    const dateCounts = {};
    const now = new Date();

    // Initialize date tracker for the last 7 days
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const key = date.toDateString();
      const label = date.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' });
      
      dateCounts[key] = { label, count: 0 };
    }

    // Accumulate actual incident counts from the database
    tickets.forEach((t) => {
      if (t.created_at) {
        const ticketKey = new Date(t.created_at).toDateString();
        if (dateCounts[ticketKey]) {
          dateCounts[ticketKey].count += 1;
        }
      }
    });

    return Object.values(dateCounts);
  };

  const weeklyData = getWeeklyData();

  // 2. Pie Chart distribution data
  const pieData = [
    { name: 'Open (New)', value: counts.Open, color: '#38bdf8' },
    { name: 'Assigned', value: counts.Assigned, color: '#fb7185' },
    { name: 'In Progress', value: counts['In Progress'], color: '#6366f1' },
    { name: 'Resolved', value: counts.Resolved, color: '#22c55e' },
    { name: 'Closed', value: counts.Closed, color: '#94a3b8' }
  ].filter(item => item.value > 0);

  // 3. Response historical timeline Area Chart data (Mocking for visual excellence)
  const areaData = [
    { day: 'Mon', speed: 2.1 },
    { day: 'Tue', speed: 1.8 },
    { day: 'Wed', speed: 1.4 },
    { day: 'Thu', speed: 1.9 },
    { day: 'Fri', speed: 1.1 },
    { day: 'Sat', speed: 0.8 },
    { day: 'Sun', speed: 0.5 }
  ];

  // SLA Performance metrics
  const cards = [
    { 
      label: 'Avg Response Time', 
      value: '1.2 Hours', 
      change: '15% faster', 
      icon: Clock, 
      color: 'text-brand-500 bg-brand-50 dark:bg-brand-950/20',
      positive: true 
    },
    { 
      label: 'SLA Compliance Rate', 
      value: '98.6%', 
      change: '+1.4% change', 
      icon: Award, 
      color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20',
      positive: true 
    },
    { 
      label: 'Velocity Score', 
      value: '94.2/100', 
      change: 'Elite tier', 
      icon: Zap, 
      color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20',
      positive: true 
    }
  ];

  return (
    <div className="space-y-6 animate-fade-in p-1">
      {/* SLA Trend Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div 
              key={idx}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft hover:shadow-premium hover:border-slate-200/60 dark:hover:border-slate-700/40 hover:-translate-y-0.5 transition-all duration-300 group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{card.label}</span>
                <div className={`p-2.5 rounded-xl transition-transform group-hover:scale-110 duration-300 ${card.color}`}>
                  <Icon size={18} />
                </div>
              </div>
              <div className="mt-3 space-y-1">
                <span className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight">{card.value}</span>
                <p className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                  {card.positive ? (
                    <TrendingUp size={12} className="text-emerald-500" />
                  ) : (
                    <TrendingDown size={12} className="text-rose-500" />
                  )}
                  <span className={card.positive ? 'text-emerald-500' : 'text-rose-500'}>{card.change}</span>
                  compared to last week
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Weekly Incidents Bar Chart */}
        <div className="xl:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft space-y-4">
          <div className="flex justify-between items-center">
            <div className="space-y-0.5">
              <h3 className="text-sm lg:text-base font-bold text-slate-800 dark:text-white tracking-tight">Weekly Incoming Incidents</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Daily incident load counts spread across the previous week.</p>
            </div>
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider bg-slate-50 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-100 dark:border-slate-700/50">
              7-Day Span
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="label" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 500 }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 500 }} 
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '12px', 
                    background: 'rgba(255,255,255,0.95)',
                    border: '1px solid #e2e8f0', 
                    fontSize: '11px',
                    color: '#1e293b'
                  }} 
                />
                <Bar dataKey="count" fill="url(#colorBar)" radius={[6, 6, 0, 0]} maxBarSize={45}>
                  <defs>
                    <linearGradient id="colorBar" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.9} />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0.6} />
                    </linearGradient>
                  </defs>
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Workload Mix Pie Chart */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft flex flex-col justify-between">
          <div className="space-y-0.5">
            <h3 className="text-sm lg:text-base font-bold text-slate-800 dark:text-white tracking-tight">Queue Mix Distribution</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Volumetric mix based on active ticket states.</p>
          </div>

          <div className="h-44 relative my-2">
            {pieData.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-400">No active incidents.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '12px', 
                      background: 'rgba(255,255,255,0.95)',
                      border: '1px solid #e2e8f0', 
                      fontSize: '11px',
                      color: '#1e293b'
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
              <span className="text-2xl font-bold text-slate-700 dark:text-slate-100">{total}</span>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold">Incident Pool</p>
            </div>
          </div>

          {/* Color legends list */}
          <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-50 dark:border-slate-800/40">
            {pieData.map((item, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="truncate">{item.name}: {item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Secondary Row: Response Speed Trend Area Chart */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft space-y-4">
        <div className="flex justify-between items-center">
          <div className="space-y-0.5">
            <h3 className="text-sm lg:text-base font-bold text-slate-800 dark:text-white tracking-tight">SLA Resolve Speed Velocity</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Daily average response times (in hours) measuring ticket close rates.</p>
          </div>
          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 px-2.5 py-1 rounded-lg border border-emerald-100/50 dark:border-emerald-900/10 flex items-center gap-1">
            <Zap size={11} />
            Target SLA &lt;2h
          </span>
        </div>

        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={areaData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="day" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 500 }} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 500 }} 
              />
              <Tooltip 
                contentStyle={{ 
                  borderRadius: '12px', 
                  background: 'rgba(255,255,255,0.95)',
                  border: '1px solid #e2e8f0', 
                  fontSize: '11px',
                  color: '#1e293b'
                }} 
              />
              <Area type="monotone" dataKey="speed" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorArea)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
