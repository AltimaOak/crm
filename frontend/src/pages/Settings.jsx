import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  User, 
  Bell, 
  ShieldAlert, 
  Database, 
  Slack,
  MessageSquare,
  Loader2,
  RefreshCw
} from 'lucide-react';
import { useTickets } from '../context/TicketsContext';

export default function Settings() {
  const { 
    showToast, 
    fetchTickets, 
    fetchStats,
    agentName,
    agentEmail,
    slackAlerts,
    emailAlerts,
    updateAgentProfile,
    setSlackAlerts,
    setEmailAlerts
  } = useTickets();

  const [resetting, setResetting] = useState(false);

  // Local form state to allow editing before submission
  const [localAgentName, setLocalAgentName] = useState(agentName);
  const [localAgentEmail, setLocalAgentEmail] = useState(agentEmail);

  // Sync local state if context values change (e.g. initial load or DB resets)
  useEffect(() => {
    setLocalAgentName(agentName);
    setLocalAgentEmail(agentEmail);
  }, [agentName, agentEmail]);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!localAgentName.trim() || !localAgentEmail.trim()) {
      showToast('Agent name and email cannot be empty!', 'error');
      return;
    }
    updateAgentProfile(localAgentName, localAgentEmail);
    showToast('Agent profile settings updated successfully!', 'success');
  };

  // Administrative DB Wipe call
  const handleResetDatabase = async () => {
    const confirmWipe = window.confirm(
      'Are you sure you want to wipe the SQLite database? This will permanently delete all support tickets and notes.'
    );
    if (!confirmWipe) return;

    setResetting(true);
    try {
      const res = await fetch('/api/db/reset', { method: 'POST' });
      const json = await res.json();
      
      if (json.success) {
        showToast('Database wiped and re-seeded successfully!', 'success');
        // Refresh context states
        await fetchTickets();
        await fetchStats();
      } else {
        showToast(json.error || 'Failed to reset database', 'error');
      }
    } catch (err) {
      console.error('Error resetting database:', err);
      showToast('Network error while resetting database.', 'error');
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6 animate-fade-in p-1">
      {/* 1. Profile Panel */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft space-y-4">
        <h3 className="text-sm lg:text-base font-bold text-slate-800 dark:text-white tracking-tight flex items-center gap-2 border-b border-slate-50 dark:border-slate-800/40 pb-3">
          <User size={16} className="text-brand-500" />
          Agent Profile
        </h3>
        
        <form onSubmit={handleSaveProfile} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Full Name</label>
            <input
              type="text"
              value={localAgentName}
              onChange={(e) => setLocalAgentName(e.target.value)}
              className="w-full p-2.5 text-xs lg:text-sm bg-slate-50 dark:bg-slate-850 border border-slate-150 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-400/20 focus:border-brand-500 transition-all text-slate-700 dark:text-slate-200"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Email Address</label>
            <input
              type="email"
              value={localAgentEmail}
              onChange={(e) => setLocalAgentEmail(e.target.value)}
              className="w-full p-2.5 text-xs lg:text-sm bg-slate-50 dark:bg-slate-850 border border-slate-150 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-400/20 focus:border-brand-500 transition-all text-slate-700 dark:text-slate-200"
            />
          </div>
          <div className="md:col-span-2 pt-2 text-right">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-tr from-brand-500 to-brand-600 rounded-xl shadow-soft hover:scale-[1.02] active:scale-95 transition-all"
            >
              Save Profile Changes
            </button>
          </div>
        </form>
      </div>

      {/* 2. Channel Integrations & Notifications */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft space-y-4">
        <h3 className="text-sm lg:text-base font-bold text-slate-800 dark:text-white tracking-tight flex items-center gap-2 border-b border-slate-50 dark:border-slate-800/40 pb-3">
          <Bell size={16} className="text-brand-500" />
          System Integrations & Alerts
        </h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850/30 border border-transparent hover:border-slate-100 dark:hover:border-slate-800/50 transition-all">
            <div className="flex gap-3">
              <div className="p-2 rounded-lg bg-pink-50 dark:bg-pink-950/20 text-pink-500">
                <Slack size={18} />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Slack Webhook Broadcaster</h4>
                <p className="text-[10px] text-slate-400">Broadcast support incident creations instantly to workspace channels.</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={slackAlerts} 
                onChange={(e) => {
                  setSlackAlerts(e.target.checked);
                  showToast(`Slack notifications ${e.target.checked ? 'enabled' : 'disabled'}!`, 'info');
                }}
                className="sr-only peer" 
              />
              <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none dark:bg-slate-750 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-500 rounded-full" />
            </label>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850/30 border border-transparent hover:border-slate-100 dark:hover:border-slate-800/50 transition-all">
            <div className="flex gap-3">
              <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500">
                <MessageSquare size={18} />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Email Digest Notifications</h4>
                <p className="text-[10px] text-slate-400">Receive morning queue summaries regarding unresolved tickets.</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={emailAlerts} 
                onChange={(e) => {
                  setEmailAlerts(e.target.checked);
                  showToast(`Email digest notifications ${e.target.checked ? 'enabled' : 'disabled'}!`, 'info');
                }}
                className="sr-only peer" 
              />
              <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none dark:bg-slate-750 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-500 rounded-full" />
            </label>
          </div>
        </div>
      </div>

      {/* 3. Database Maintenance Operations */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft space-y-4">
        <h3 className="text-sm lg:text-base font-bold text-slate-800 dark:text-white tracking-tight flex items-center gap-2 border-b border-slate-50 dark:border-slate-800/40 pb-3">
          <Database size={16} className="text-brand-500" />
          System Maintenance & Data
        </h3>
        
        <div className="p-4 rounded-xl bg-rose-50/50 dark:bg-rose-950/10 border border-rose-100/50 dark:border-rose-900/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert size={14} className="text-rose-500" />
              Developer Administration Controls
            </h4>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 max-w-lg leading-relaxed">
              Resetting drops all tables and permanently deletes all support incidents and notes to start completely clean and fresh.
            </p>
          </div>
          <button
            onClick={handleResetDatabase}
            disabled={resetting}
            className="flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-rose-500 hover:bg-rose-600 rounded-xl shadow-soft disabled:opacity-40 disabled:pointer-events-none active:scale-95 transition-all"
          >
            {resetting ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <RefreshCw size={14} />
            )}
            Reset SQLite Database
          </button>
        </div>
      </div>

      {/* 4. Session & Logout Controls */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft space-y-4">
        <h3 className="text-sm lg:text-base font-bold text-slate-800 dark:text-white tracking-tight flex items-center gap-2 border-b border-slate-50 dark:border-slate-800/40 pb-3">
          <ShieldAlert size={16} className="text-brand-500" />
          Account Session
        </h3>
        
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">
              Terminate Portal Session
            </h4>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 max-w-lg leading-relaxed">
              Log out of the SevaDesk CRM enterprise dashboard. You will need the demo admin credentials to log back in.
            </p>
          </div>
          <button
            onClick={() => {
              localStorage.removeItem('sevaDesk_isLoggedIn');
              window.location.href = '#/login';
              window.location.reload();
            }}
            className="flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 dark:text-slate-350 rounded-xl transition-all active:scale-95 cursor-pointer"
          >
            Logout Session
          </button>
        </div>
      </div>
    </div>
  );
}
