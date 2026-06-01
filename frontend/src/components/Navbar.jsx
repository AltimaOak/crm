 import React from 'react';
import { 
  Sun, 
  Moon, 
  Search, 
  Menu, 
  Plus, 
  Bell
} from 'lucide-react';
import { useTickets } from '../context/TicketsContext';

export default function Navbar({ setSidebarOpen, onCreateTicketClick, currentRoute, setCurrentRoute }) {
  const { darkMode, toggleDarkMode, searchQuery, setSearchQuery } = useTickets();

  // Get dynamic title based on the route
  const getPageTitle = () => {
    switch (currentRoute) {
      case 'dashboard':
        return 'Overview';
      case 'tickets':
        return 'Support Queue';
      case 'ticket-details':
        return 'Ticket Workspace';
      case 'analytics':
        return 'Intelligence & Charts';
      case 'settings':
        return 'Settings';
      default:
        return 'SupportFlow';
    }
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-6 glassmorphism border-b border-slate-100 dark:border-slate-800/40">
      {/* Mobile Menu, Logo & Page Title in Title Bar */}
      <div className="flex items-center gap-2.5">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-1 rounded-lg text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 lg:hidden"
        >
          <Menu size={20} />
        </button>
        <img 
          src="/logo1.png" 
          alt="SupportFlow Logo" 
          className="h-7 w-auto object-contain rounded-md filter drop-shadow-sm dark:brightness-110" 
        />
        <span className="text-slate-200 dark:text-slate-800/80 font-light text-xs lg:text-sm">|</span>
        <h1 className="text-xs lg:text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          {getPageTitle()}
        </h1>
      </div>

      {/* Global Search Bar (Focused when on support queue/overview) */}
      <div className="hidden md:flex items-center w-80 lg:w-96 relative">
        <span className="absolute left-3 text-slate-400">
          <Search size={16} />
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            if (currentRoute !== 'tickets' && setCurrentRoute) {
              setCurrentRoute('tickets');
            }
          }}
          placeholder="Search tickets by customer, id, topic..."
          className="w-full pl-9 pr-4 py-1.5 text-xs lg:text-sm bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100/50 dark:hover:bg-slate-800/80 border border-slate-100 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-400/20 focus:border-brand-500 transition-all text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500"
        />
      </div>

      {/* Utility Actions & User Menu */}
      <div className="flex items-center gap-3">
        {/* Quick Search for Mobile */}
        <div className="md:hidden relative">
          {/* We will let mobile users search on the page, or just keep it simple */}
        </div>

        {/* Dark Mode Toggle */}
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-xl text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800 transition-all border border-transparent hover:border-slate-100 dark:hover:border-slate-800"
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {darkMode ? (
            <Sun size={18} className="text-brand-400" />
          ) : (
            <Moon size={18} className="text-slate-500" />
          )}
        </button>

        {/* Notifications Icon (Mock) */}
        <button className="p-2 rounded-xl text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800 transition-all hidden sm:block border border-transparent hover:border-slate-100 dark:hover:border-slate-800">
          <Bell size={18} />
        </button>

        {/* Create Ticket Trigger Button */}
        <button
          onClick={onCreateTicketClick}
          className="flex items-center gap-1.5 px-3 py-1.5 lg:px-4 lg:py-2 text-xs lg:text-sm font-semibold text-white bg-gradient-to-tr from-brand-500 to-brand-600 rounded-xl hover:from-brand-600 hover:to-brand-700 hover:scale-[1.02] shadow-soft shadow-brand-200/40 hover:shadow-brand-300/40 active:scale-95 transition-all duration-150"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">New Ticket</span>
        </button>
      </div>
    </header>
  );
}
