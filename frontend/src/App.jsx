import React, { useState, useEffect } from 'react';
import { 
  HashRouter, 
  Routes, 
  Route, 
  Navigate, 
  useLocation, 
  useParams, 
  useNavigate 
} from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { TicketsProvider, useTickets } from './context/TicketsContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import AllTickets from './pages/AllTickets';
import TicketDetails from './pages/TicketDetails';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Preloader from './components/Preloader';
import { 
  X, 
  Loader2, 
  CheckCircle2, 
  Info, 
  AlertCircle 
} from 'lucide-react';

// 1. Protected Route Guard
function ProtectedRoute({ children }) {
  const isLoggedIn = localStorage.getItem('sevaDesk_isLoggedIn');
  if (isLoggedIn !== 'true') {
    return <Navigate to="/login" replace />;
  }
  return children;
}

// 2. Ticket Details Wrapper to feed React Router params into old prop structure
function TicketDetailsWrapper({ setCurrentRoute }) {
  const { ticketId } = useParams();
  return <TicketDetails ticketId={ticketId} setCurrentRoute={setCurrentRoute} />;
}

// 3. Primary Dashboard Layout Viewport Container
function DashboardLayout() {
  const { 
    toasts, 
    removeToast, 
    createTicket 
  } = useTickets();

  const location = useLocation();
  const navigate = useNavigate();

  // Modal open states
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Form states for creating tickets
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [desc, setDesc] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Ticket Modal creation logic
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    // Basic Validation
    if (!custName.trim() || !custEmail.trim() || !subject.trim() || !desc.trim()) {
      setFormError('All fields are required.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(custEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    const result = await createTicket({
      customer_name: custName,
      customer_email: custEmail,
      subject,
      description: desc
    });

    setSubmitting(false);

    if (result.success) {
      // Clear Form and Close Modal
      setCustName('');
      setCustEmail('');
      setSubject('');
      setDesc('');
      setIsCreateOpen(false);
    } else {
      setFormError(result.error || 'Failed to submit ticket.');
    }
  };

  // Convert current React Router path to the historical currentRoute state
  const path = location.pathname;
  let currentRoute = 'dashboard';
  if (path.startsWith('/tickets')) {
    currentRoute = 'tickets';
  } else if (path.startsWith('/ticket/')) {
    currentRoute = 'ticket-details';
  } else if (path.startsWith('/analytics')) {
    currentRoute = 'analytics';
  } else if (path.startsWith('/settings')) {
    currentRoute = 'settings';
  }

  // Backward compatibility caller to redirect paths
  const setCurrentRoute = (route) => {
    if (route === 'dashboard') navigate('/dashboard');
    else if (route === 'tickets') navigate('/tickets');
    else if (route === 'analytics') navigate('/analytics');
    else if (route === 'settings') navigate('/settings');
  };

  return (
    <div className="min-h-screen flex bg-slate-50/50 dark:bg-slate-950 transition-colors duration-300">
      
      {/* Sidebar Nav */}
      <Sidebar 
        currentRoute={currentRoute} 
        setCurrentRoute={setCurrentRoute}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        
        {/* Sticky Header Navbar */}
        <Navbar 
          setSidebarOpen={setSidebarOpen} 
          onCreateTicketClick={() => setIsCreateOpen(true)}
          currentRoute={currentRoute}
          setCurrentRoute={setCurrentRoute}
        />

        {/* Dynamic Page Content Viewport */}
        <main className="flex-1 p-4 lg:p-6 overflow-y-auto bg-grid-pattern dark:bg-slate-950">
          <Routes>
            <Route path="/dashboard" element={<Dashboard setCurrentRoute={setCurrentRoute} />} />
            <Route path="/tickets" element={<AllTickets setCurrentRoute={setCurrentRoute} onCreateTicketClick={() => setIsCreateOpen(true)} />} />
            <Route path="/ticket/:ticketId" element={<TicketDetailsWrapper setCurrentRoute={setCurrentRoute} />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>

      {/* Create Ticket Modal Overlay */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/30 backdrop-blur-sm animate-fade-in">
          {/* Modal Container */}
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-premium overflow-hidden animate-scale-up">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800/60">
              <div className="flex flex-col">
                <h3 className="text-base font-bold text-slate-800 dark:text-white tracking-tight">Create Support Ticket</h3>
                <p className="text-[10px] text-slate-400">Queue a new support incident for agent triage.</p>
              </div>
              <button 
                onClick={() => setIsCreateOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form Content */}
            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-100/50 dark:border-rose-900/20 text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-2">
                  <AlertCircle size={14} className="shrink-0" />
                  {formError}
                </div>
              )}

              {/* Grid: Customer Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Customer Name</label>
                  <input
                    type="text"
                    value={custName}
                    onChange={(e) => setCustName(e.target.value)}
                    placeholder="e.g. Tony Stark"
                    className="w-full p-2.5 text-xs lg:text-sm bg-slate-50 dark:bg-slate-850 border border-slate-150 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-400/20 focus:border-brand-500 transition-all text-slate-700 dark:text-slate-200"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Customer Email</label>
                  <input
                    type="email"
                    value={custEmail}
                    onChange={(e) => setCustEmail(e.target.value)}
                    placeholder="e.g. tony@stark.com"
                    className="w-full p-2.5 text-xs lg:text-sm bg-slate-50 dark:bg-slate-850 border border-slate-150 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-400/20 focus:border-brand-500 transition-all text-slate-700 dark:text-slate-200"
                    required
                  />
                </div>
              </div>

              {/* Subject */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Subject Title</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Dashboard failing to sync invoice charges"
                  className="w-full p-2.5 text-xs lg:text-sm bg-slate-50 dark:bg-slate-850 border border-slate-150 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-400/20 focus:border-brand-500 transition-all text-slate-700 dark:text-slate-200"
                  required
                />
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Description Details</label>
                <textarea
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="Please list full details of the support issue..."
                  rows={4}
                  className="w-full p-2.5 text-xs lg:text-sm bg-slate-50 dark:bg-slate-850 border border-slate-150 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-400/20 focus:border-brand-500 transition-all text-slate-700 dark:text-slate-200"
                  required
                />
              </div>

              {/* Footer Buttons */}
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-50 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-350 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-tr from-brand-500 to-brand-600 rounded-xl shadow-soft hover:scale-[1.02] disabled:opacity-40 disabled:scale-100 disabled:pointer-events-none active:scale-95 transition-all"
                >
                  {submitting ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    'Submit Ticket'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Legacy Custom Toast Notification Overlay Stack */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => {
          const alertConfig = {
            success: {
              icon: CheckCircle2,
              color: 'border-emerald-100 bg-emerald-50/95 dark:bg-emerald-950/90 text-emerald-600 dark:text-emerald-400 shadow-emerald-100/10'
            },
            info: {
              icon: Info,
              color: 'border-sky-100 bg-sky-50/95 dark:bg-sky-950/90 text-sky-600 dark:text-sky-400 shadow-sky-100/10'
            },
            error: {
              icon: AlertCircle,
              color: 'border-rose-100 bg-rose-50/95 dark:bg-rose-950/90 text-rose-600 dark:text-rose-400 shadow-rose-100/10'
            }
          };

          const config = alertConfig[toast.type] || alertConfig.success;
          const AlertIcon = config.icon;

          return (
            <div
              key={toast.id}
              className={`
                flex items-center justify-between p-3.5 rounded-2xl border pointer-events-auto shadow-md backdrop-blur-sm
                transition-all duration-300 animate-slide-in
                ${config.color}
              `}
            >
              <div className="flex gap-2.5 min-w-0">
                <AlertIcon size={16} className="shrink-0 mt-0.5" />
                <span className="text-xs font-semibold truncate pr-2 leading-tight">{toast.message}</span>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors shrink-0"
              >
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>

    </div>
  );
}

// 4. App Content controller for preloading state and rendering layout
function AppContent() {
  const [isPreloading, setIsPreloading] = useState(true);

  return (
    <>
      <AnimatePresence mode="wait">
        {isPreloading && (
          <Preloader onComplete={() => setIsPreloading(false)} />
        )}
      </AnimatePresence>

      {!isPreloading && (
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/*" element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          } />
        </Routes>
      )}
    </>
  );
}

// 5. Global App Entry with Context Provider
export default function App() {
  return (
    <TicketsProvider>
      <HashRouter>
        <AppContent />
        <Toaster position="top-right" reverseOrder={false} />
      </HashRouter>
    </TicketsProvider>
  );
}
