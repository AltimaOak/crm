import React, { useState } from 'react';
import { 
  Ticket, 
  Inbox, 
  Play, 
  CheckCircle, 
  AlertCircle,
  TrendingUp,
  ArrowRight,
  Clock,
  ExternalLink,
  Check,
  User,
  X,
  Archive,
  RefreshCw
} from 'lucide-react';
import { useTickets } from '../context/TicketsContext';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

export default function Dashboard({ setCurrentRoute }) {
  const { stats, tickets, activeTickets, loading, updateTicketStatus, addNote, agentName } = useTickets();
  const firstName = agentName ? agentName.split(' ')[0] : 'Agent';
  const [resolvingTicket, setResolvingTicket] = useState(null);
  const [resolutionText, setResolutionText] = useState('');
  const [activeTab, setActiveTab] = useState('Open');

  const getRelativeTime = (isoString) => {
    if (!isoString) return '';
    const created = new Date(isoString);
    const diffMs = new Date() - created;
    const diffMins = Math.round(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.round(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.round(diffHours / 24);
    return `${diffDays}d ago`;
  };

  // Metrics calculation
  const total = stats.total || 0;
  const counts = stats.counts || { Open: 0, Assigned: 0, 'In Progress': 0, Resolved: 0, Closed: 0 };
  const health = stats.healthPercentage || 0;
  const bottleneck = stats.bottleneck || 'All systems normal.';

  const metrics = [
    { 
      label: 'Total Tickets', 
      value: total, 
      change: '+12% from last week', 
      icon: Ticket, 
      color: 'text-slate-500 bg-slate-50 dark:bg-slate-800/60' 
    },
    { 
      label: 'New', 
      value: counts.Open, 
      change: 'Needs triage', 
      icon: Inbox, 
      color: 'text-sky-500 bg-sky-50 dark:bg-sky-950/20' 
    },
    { 
      label: 'Assigned', 
      value: counts.Assigned, 
      change: 'Claimed by agents', 
      icon: User, 
      color: 'text-pink-500 bg-pink-50 dark:bg-pink-950/20' 
    },
    { 
      label: 'In Progress', 
      value: counts['In Progress'], 
      change: 'Active investigations', 
      icon: Play, 
      color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20' 
    },
    { 
      label: 'Resolved', 
      value: counts.Resolved, 
      change: 'Fixed incidents', 
      icon: CheckCircle, 
      color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20' 
    },
    { 
      label: 'Closed', 
      value: counts.Closed, 
      change: 'Archived incidents', 
      icon: Archive, 
      color: 'text-slate-400 bg-slate-50 dark:bg-slate-800/40' 
    }
  ];

  // Pie chart data
  const pieData = [
    { name: 'New', value: counts.Open, color: '#38bdf8' },
    { name: 'Assigned', value: counts.Assigned, color: '#fb7185' },
    { name: 'In Progress', value: counts['In Progress'], color: '#6366f1' },
    { name: 'Resolved', value: counts.Resolved, color: '#22c55e' },
    { name: 'Closed', value: counts.Closed, color: '#94a3b8' }
  ].filter(item => item.value > 0);

  // Pipeline stages configuration
  const stages = [
    { key: 'Open', label: 'New' },
    { key: 'Assigned', label: 'Assigned' },
    { key: 'In Progress', label: 'In Progress' },
    { key: 'Resolved', label: 'Resolved' },
    { key: 'Closed', label: 'Closed' }
  ];

  return (
    <div className="space-y-6 animate-fade-in p-1">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-tr from-brand-50 to-brand-100/50 dark:from-slate-900 dark:to-brand-950/20 border border-brand-100/30 dark:border-brand-900/10 shadow-soft">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Welcome back, {firstName} 👋</h2>
          <p className="text-xs lg:text-sm text-slate-500 dark:text-slate-400">Here is the latest snapshot of your customer support ecosystem.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700/50 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <Clock size={14} className="text-brand-500" />
            SLA Health: {health}%
          </div>
        </div>
      </div>

      {/* 1. Analytics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {metrics.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div 
              key={idx}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft hover:shadow-premium hover:border-slate-200/60 dark:hover:border-slate-700/40 hover:-translate-y-0.5 transition-all duration-300 group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">{card.label}</span>
                <div className={`p-2.5 rounded-xl transition-transform group-hover:scale-110 duration-300 ${card.color}`}>
                  <Icon size={18} />
                </div>
              </div>
              <div className="mt-3 space-y-1">
                <span className="text-2xl lg:text-3xl font-bold text-slate-800 dark:text-white tracking-tight">
                  {loading ? (
                    <div className="w-16 h-8 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                  ) : (
                    card.value
                  )}
                </span>
                <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500 flex items-center gap-1">
                  <TrendingUp size={12} className="text-brand-500" />
                  {card.change}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Grid: Pipeline Health & Mini-charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* 2. Pipeline Health Section (2 cols wide on large screens) */}
        <div className="xl:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <h3 className="text-sm lg:text-base font-bold text-slate-800 dark:text-white tracking-tight">Pipeline Lifecycle</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500">Live progression of support tickets through active phases.</p>
            </div>
            <span className="text-xs font-bold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/30 px-3 py-1 rounded-full border border-brand-100/50 dark:border-brand-900/30">
              Active Queue
            </span>
          </div>
          {/* Mobile Columns Tab Selector */}
          <div className="flex md:hidden items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-100 dark:border-slate-800/60 mb-4 scrollbar-none shrink-0">
            {[
              { key: 'Open', label: 'New', count: activeTickets.filter(t => t.status === 'Open').length },
              { key: 'Assigned', label: 'Assigned', count: activeTickets.filter(t => t.status === 'Assigned').length },
              { key: 'In Progress', label: 'In Progress', count: activeTickets.filter(t => t.status === 'In Progress').length },
              { key: 'Resolved', label: 'Resolved', count: activeTickets.filter(t => t.status === 'Resolved').length },
              { key: 'Closed', label: 'Closed', count: activeTickets.filter(t => t.status === 'Closed').length }
            ].map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                    isActive 
                      ? 'bg-brand-500 border-brand-500 text-white shadow-soft shadow-brand-200/50' 
                      : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-700'
                  }`}
                >
                  {tab.label}
                  <span className={`px-1.5 py-0.5 text-[9px] font-bold rounded-md ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Interactive Live Pipeline Board */}
          <div className="flex gap-4 pt-2 overflow-x-auto pb-3 scrollbar-thin">
            {[
              { key: 'Open', label: 'New', desc: 'Needs triage', color: 'border-t-sky-400 dark:border-t-sky-500' },
              { key: 'Assigned', label: 'Assigned', desc: 'Claimed by agents', color: 'border-t-pink-400 dark:border-t-pink-500' },
              { key: 'In Progress', label: 'In Progress', desc: 'Active investigations', color: 'border-t-indigo-400 dark:border-t-indigo-500' },
              { key: 'Resolved', label: 'Resolved', desc: 'Verified solutions', color: 'border-t-emerald-400 dark:border-t-emerald-500' },
              { key: 'Closed', label: 'Closed', desc: 'Archived incidents', color: 'border-t-slate-400 dark:border-t-slate-500' }
            ].map((col) => {
              const colTickets = activeTickets.filter(t => t.status === col.key);
              const isTabActive = activeTab === col.key;
              
              return (
                <div 
                  key={col.key} 
                  className={`
                    ${isTabActive ? 'flex' : 'hidden md:flex'}
                    flex-col flex-1 min-w-[245px] md:min-w-[220px] bg-slate-50/50 dark:bg-slate-850/20 border-t-4 ${col.color} border-x border-b border-slate-150/40 dark:border-slate-800/60 rounded-2xl p-4 min-h-[400px] max-h-[480px] shadow-sm
                  `}
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800/60 mb-3 shrink-0">
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider truncate">{col.label}</h4>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{col.desc}</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-800/80 rounded-full shadow-sm shrink-0">
                      {colTickets.length}
                    </span>
                  </div>

                  {/* Scrollable Column Cards Container */}
                  <div className="flex-1 overflow-y-auto space-y-3 pr-1 min-h-0 scrollbar-thin">
                    <AnimatePresence initial={false}>
                      {colTickets.map((ticket) => {
                        const initials = ticket.customer_name
                          ? ticket.customer_name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
                          : 'C';
                        
                        return (
                          <motion.div
                            key={ticket.ticket_id}
                            layout
                            initial={{ opacity: 0, y: 12, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.96 }}
                            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                            className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 rounded-xl p-3.5 shadow-sm hover:shadow-soft hover:border-slate-250 dark:hover:border-slate-750 transition-all flex flex-col justify-between min-h-[125px] relative group"
                          >
                            <div className="space-y-2">
                              {/* Card Header metadata */}
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-wider">
                                  {ticket.ticket_id}
                                </span>
                                <span className="text-[9px] font-semibold text-slate-400 dark:text-slate-500 flex items-center gap-1">
                                  <Clock size={10} />
                                  {getRelativeTime(ticket.created_at)}
                                </span>
                              </div>

                              {/* Subject title */}
                              <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200 line-clamp-2 leading-snug">
                                {ticket.subject}
                              </h5>

                              {/* Prominent Status Labels inside card body */}
                              {ticket.status === 'Resolved' && (
                                <div className="p-1.5 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-100/20 dark:border-emerald-900/10 text-[9px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 shrink-0">
                                  <CheckCircle size={11} className="text-emerald-500 shrink-0" />
                                  Incident Solved & Resolved
                                </div>
                              )}
                              {ticket.status === 'Closed' && (
                                <div className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-750 text-[9px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1 shrink-0">
                                  <Archive size={11} className="text-slate-450 shrink-0" />
                                  Incident Closed & Archived
                                </div>
                              )}
                            </div>

                            {/* Customer Profile & Card Actions */}
                            <div className="mt-3.5 pt-2.5 border-t border-slate-50 dark:border-slate-850 flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <div className="w-5 h-5 rounded-full flex items-center justify-center bg-gradient-to-tr from-brand-400 to-brand-500 text-white font-bold text-[9px] shrink-0 shadow-sm">
                                  {initials}
                                </div>
                                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                                  {ticket.customer_name}
                                </span>
                              </div>

                              {/* Progression Contextual Action buttons */}
                              <div className="flex items-center gap-1 shrink-0">
                                {col.key === 'Open' && (
                                  <button
                                    onClick={() => updateTicketStatus(ticket.ticket_id, 'Assigned')}
                                    className="px-2 py-1 text-[9px] font-extrabold text-white bg-gradient-to-tr from-sky-500 to-sky-600 rounded-lg hover:scale-[1.04] active:scale-95 transition-all shadow-sm flex items-center gap-0.5 cursor-pointer"
                                    title="Claim Incident"
                                  >
                                    <User size={9} />
                                    Claim
                                  </button>
                                )}
                                {col.key === 'Assigned' && (
                                  <button
                                    onClick={() => updateTicketStatus(ticket.ticket_id, 'In Progress')}
                                    className="px-2 py-1 text-[9px] font-extrabold text-white bg-gradient-to-tr from-pink-500 to-pink-600 rounded-lg hover:scale-[1.04] active:scale-95 transition-all shadow-sm flex items-center gap-0.5 cursor-pointer"
                                    title="Start Work"
                                  >
                                    <Play size={9} fill="white" />
                                    Work
                                  </button>
                                )}
                                {col.key === 'In Progress' && (
                                  <button
                                    onClick={() => setResolvingTicket(ticket)}
                                    className="px-2 py-1 text-[9px] font-extrabold text-white bg-gradient-to-tr from-emerald-500 to-emerald-600 rounded-lg hover:scale-[1.04] active:scale-95 transition-all shadow-sm flex items-center gap-0.5 cursor-pointer"
                                    title="Resolve Incident"
                                  >
                                    <Check size={9} />
                                    Resolve
                                  </button>
                                )}
                                {col.key === 'Resolved' && (
                                  <button
                                    onClick={() => updateTicketStatus(ticket.ticket_id, 'Closed')}
                                    className="px-2 py-1 text-[9px] font-extrabold text-white bg-slate-700 hover:bg-slate-800 rounded-lg hover:scale-[1.04] active:scale-95 transition-all shadow-sm flex items-center gap-0.5 cursor-pointer"
                                    title="Close & Archive"
                                  >
                                    <Archive size={9} />
                                    Close
                                  </button>
                                )}
                                {col.key === 'Closed' && (
                                  <button
                                    onClick={() => updateTicketStatus(ticket.ticket_id, 'In Progress')}
                                    className="px-2 py-1 text-[9px] font-extrabold text-brand-600 bg-brand-50 hover:bg-brand-100 rounded-lg hover:scale-[1.04] active:scale-95 transition-all shadow-sm flex items-center gap-0.5 cursor-pointer border border-brand-100 dark:bg-brand-950/20 dark:border-brand-900/30 dark:text-brand-400"
                                    title="Reopen incident"
                                  >
                                    <RefreshCw size={9} />
                                    Reopen
                                  </button>
                                )}
                                <a
                                  href={`#/ticket/${ticket.ticket_id}`}
                                  onClick={() => setCurrentRoute('ticket-details')}
                                  className="p-1 rounded-lg bg-slate-50 dark:bg-slate-800/80 text-slate-400 hover:text-brand-500 dark:hover:text-brand-400 transition-colors"
                                  title="View Details workspace"
                                >
                                  <ExternalLink size={10} />
                                </a>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>

                    {colTickets.length === 0 && (
                      <div className="h-full flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-slate-100 dark:border-slate-800/30 rounded-xl bg-white/40 dark:bg-slate-900/10">
                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Queue Clear</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* SLA Health Indicator & Bottleneck Box */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex gap-3 min-w-0">
              <div className="p-2 rounded-lg bg-orange-50 dark:bg-orange-950/20 text-orange-500 shrink-0">
                <AlertCircle size={18} />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">Queue Health Insights</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-lg">{bottleneck}</p>
              </div>
            </div>
            <div className="w-full md:w-auto shrink-0 flex items-center justify-between gap-3 p-2 bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-100/50 dark:border-slate-800/50">
              <div className="text-right">
                <div className="text-xs font-bold text-slate-800 dark:text-white">Workflow Index</div>
                <div className="text-[10px] font-medium text-slate-400">Target SLA Compliance</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                {health}%
              </div>
            </div>
          </div>
        </div>

        {/* 3. Mini Workload Recharts Pie Chart (1 col wide) */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft flex flex-col justify-between">
          <div className="space-y-0.5">
            <h3 className="text-sm lg:text-base font-bold text-slate-800 dark:text-white tracking-tight">Workload Mix</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500">Distribution of tickets across queues.</p>
          </div>

          <div className="h-44 relative my-2">
            {pieData.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-400">No active tickets to chart.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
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
              <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold">Volume</p>
            </div>
          </div>

          {/* Color legends */}
          <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-50 dark:border-slate-800/40">
            {pieData.map((item, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="truncate">{item.name}: {item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity Table Preview */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <h3 className="text-sm lg:text-base font-bold text-slate-800 dark:text-white tracking-tight">Recent Incidents</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500">Triage incoming tickets. Real-time updates.</p>
          </div>
          <button 
            onClick={() => {
              window.location.hash = '#/tickets';
              setCurrentRoute('tickets');
            }}
            className="flex items-center gap-1 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-700 transition-colors"
          >
            Manage Queue
            <ArrowRight size={14} />
          </button>
        </div>

        {/* Incidents Board */}
        <div className="overflow-x-auto">
          {tickets.length === 0 ? (
            <div className="text-center py-6 text-xs text-slate-400">No recent incidents. Nice work!</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] lg:text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <th className="pb-3 pr-4">Ticket</th>
                  <th className="pb-3 pr-4">Customer</th>
                  <th className="pb-3 pr-4">Subject</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/30">
                {tickets.slice(0, 4).map((ticket) => {
                  
                  const statusColors = {
                    'Open': 'bg-sky-50 dark:bg-sky-950/20 text-sky-600 dark:text-sky-400 border-sky-100 dark:border-sky-900/30',
                    'Assigned': 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-900/30',
                    'In Progress': 'bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/30',
                    'Resolved': 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30',
                    'Closed': 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-150 dark:border-slate-700/50'
                  };

                  return (
                    <tr 
                      key={ticket.id} 
                      className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors text-xs lg:text-sm"
                    >
                      <td className="py-3.5 pr-4 font-bold text-slate-800 dark:text-slate-200">
                        {ticket.ticket_id}
                      </td>
                      <td className="py-3.5 pr-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-700 dark:text-slate-350">{ticket.customer_name}</span>
                          <span className="text-[10px] text-slate-400">{ticket.customer_email}</span>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 max-w-xs truncate text-slate-600 dark:text-slate-400 font-medium">
                        {ticket.subject}
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusColors[ticket.status] || 'bg-slate-50 text-slate-500'}`}>
                          {ticket.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <a
                          href={`#/ticket/${ticket.ticket_id}`}
                          onClick={() => setCurrentRoute('ticket-details')}
                          className="inline-flex items-center justify-center p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/30 dark:hover:text-brand-400 transition-all"
                          title="Open Ticket Details"
                        >
                          <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* 2.2 Resolution Modal Overlay */}
      {resolvingTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-sm animate-fade-in animate-duration-200">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-premium overflow-hidden animate-scale-up animate-duration-200">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle className="text-emerald-500" size={16} />
                  Resolve Ticket {resolvingTicket.ticket_id}
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Separate resolution action: Submit solution logs to close.</p>
              </div>
              <button 
                onClick={() => { setResolvingTicket(null); setResolutionText(''); }}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={async (e) => {
              e.preventDefault();
              if (!resolutionText.trim()) return;
              const noteAdded = await addNote(resolvingTicket.ticket_id, `Resolution Summary:\n${resolutionText}`);
              if (noteAdded) {
                await updateTicketStatus(resolvingTicket.ticket_id, 'Resolved');
              }
              setResolvingTicket(null);
              setResolutionText('');
            }} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Resolution Summary</label>
                <textarea
                  value={resolutionText}
                  onChange={(e) => setResolutionText(e.target.value)}
                  placeholder="Describe the exact solution, patches applied, or troubleshooting details that resolved this support ticket..."
                  rows={4}
                  className="w-full p-3.5 text-xs lg:text-sm bg-slate-50 dark:bg-slate-850 border border-slate-150 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-400/20 focus:border-brand-500 transition-all text-slate-750 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-50 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => { setResolvingTicket(null); setResolutionText(''); }}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-350 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!resolutionText.trim()}
                  className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-tr from-emerald-500 to-emerald-600 rounded-xl shadow-soft hover:scale-[1.02] active:scale-95 disabled:opacity-45 disabled:pointer-events-none transition-all flex items-center gap-1 cursor-pointer"
                >
                  <Check size={14} />
                  Confirm Resolution
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
