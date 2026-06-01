import React from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { 
  LayoutDashboard, 
  Ticket, 
  BarChart3, 
  Settings as SettingsIcon, 
  Menu,
  Activity,
  LogOut
} from 'lucide-react';
import { useTickets } from '../context/TicketsContext';

export default function Sidebar({ currentRoute, setCurrentRoute, sidebarOpen, setSidebarOpen }) {
  const navigate = useNavigate();
  const { agentName } = useTickets();

  const initials = agentName
    ? agentName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'A';

  const handleLogout = () => {
    localStorage.removeItem('sevaDesk_isLoggedIn');
    toast.success('Logged out successfully!', {
      style: {
        borderRadius: '12px',
        fontSize: '12px',
      }
    });
    navigate('/login');
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '#/dashboard' },
    { id: 'tickets', label: 'All Tickets', icon: Ticket, path: '#/tickets' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, path: '#/analytics' },
    { id: 'settings', label: 'Settings', icon: SettingsIcon, path: '#/settings' }
  ];

  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed top-0 bottom-0 left-0 z-50 flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800/60
        transform transition-transform duration-300 ease-in-out lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Sidebar Header Brand */}
        <div className="flex items-center justify-between h-24 px-5 border-b border-slate-100 dark:border-slate-800/60">
          <div className="flex items-center gap-2">
            <img 
              src="/logo1.png" 
              alt="SupportFlow Logo" 
              className="h-14 w-auto object-contain rounded-lg filter drop-shadow-sm dark:brightness-110" 
            />
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-slate-800 dark:text-white tracking-tight leading-none text-xs lg:text-sm truncate">SevaDesk</span>
              <span className="text-[9px] text-brand-500 font-bold tracking-wider uppercase mt-1 truncate">CRM</span>
            </div>
          </div>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 lg:hidden shrink-0"
          >
            <Menu size={20} />
          </button>
        </div>

        {/* Primary Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            // Determine active route state (hash routing matches)
            const isActive = currentRoute === item.id || (item.id === 'tickets' && currentRoute === 'ticket-details');
            const Icon = item.icon;

            return (
              <a
                key={item.id}
                href={item.path}
                onClick={() => {
                  setCurrentRoute(item.id);
                  setSidebarOpen(false);
                }}
                className={`
                  flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 group
                  ${isActive 
                    ? 'bg-brand-50/70 dark:bg-brand-950/20 text-brand-600 dark:text-brand-400 shadow-sm shadow-brand-100/30' 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-800 dark:hover:text-slate-200'}
                `}
              >
                <Icon 
                  size={18} 
                  className={`
                    transition-transform duration-200 group-hover:scale-110
                    ${isActive ? 'text-brand-500' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'}
                  `}
                />
                {item.label}
                {isActive && (
                  <span className="w-1.5 h-1.5 ml-auto rounded-full bg-brand-500 dark:bg-brand-400" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800/60">
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex items-center justify-center w-9 h-9 rounded-full bg-brand-100 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 text-sm font-semibold shrink-0">
                {initials}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">{agentName}</span>
                <span className="text-[10px] text-slate-400 truncate">Support Engineer</span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all cursor-pointer shrink-0"
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
