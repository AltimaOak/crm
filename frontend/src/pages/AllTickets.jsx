import React from 'react';
import { 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  ArrowRight,
  Filter,
  Plus,
  RefreshCw,
  Mail,
  User,
  AlertCircle
} from 'lucide-react';
import { useTickets } from '../context/TicketsContext';

export default function AllTickets({ setCurrentRoute, onCreateTicketClick }) {
  const { 
    tickets, 
    stats,
    loading, 
    currentPage, 
    totalPages, 
    setCurrentPage, 
    statusFilter, 
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    fetchTickets
  } = useTickets();

  // Status counts for filters
  const counts = stats.counts || { Open: 0, Assigned: 0, 'In Progress': 0, Resolved: 0, Closed: 0 };
  const total = stats.total || 0;

  const filters = [
    { id: 'All', label: 'All Incidents', count: total },
    { id: 'Open', label: 'Open', count: counts.Open },
    { id: 'Assigned', label: 'Assigned', count: counts.Assigned },
    { id: 'In Progress', label: 'In Progress', count: counts['In Progress'] },
    { id: 'Resolved', label: 'Resolved', count: counts.Resolved },
    { id: 'Closed', label: 'Closed', count: counts.Closed }
  ];

  // Helper to format date
  const formatDate = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in p-1">
      {/* 1. Filter Tabs Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-1 border-b border-slate-100 dark:border-slate-800/40">
        {/* Status Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto">
          {filters.map((filter) => {
            const isActive = statusFilter === filter.id;
            
            // Tab badges custom styling
            const badgeColors = isActive
              ? 'bg-brand-500 text-white'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:bg-slate-200 dark:group-hover:bg-slate-700';

            return (
              <button
                key={filter.id}
                onClick={() => {
                  setStatusFilter(filter.id);
                  setCurrentPage(1); // Reset page on tab shift
                }}
                className={`
                  flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-xl transition-all duration-200 group whitespace-nowrap
                  ${isActive 
                    ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white shadow-sm border border-slate-100 dark:border-slate-800' 
                    : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'}
                `}
              >
                {filter.label}
                <span className={`px-1.5 py-0.5 text-[9px] font-bold rounded-md ${badgeColors}`}>
                  {filter.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Sync/Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchTickets()}
            className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-all active:scale-95"
            title="Reload Queue"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin text-brand-500' : ''} />
          </button>
        </div>
      </div>

      {/* 2. Main Ticket List / Table Card */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft overflow-hidden">
        {/* Mobile Search block */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800/60 md:hidden relative">
          <span className="absolute left-7 top-1/2 -translate-y-1/2 text-slate-400">
            <Search size={16} />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tickets..."
            className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 rounded-xl focus:outline-none"
          />
        </div>

        {/* Table / Card Viewport */}
        <div>
          {loading ? (
            /* Loading Skeleton States */
            <div className="p-6 space-y-4">
              {[...Array(5)].map((_, idx) => (
                <div key={idx} className="flex items-center justify-between py-3 border-b border-slate-50 dark:border-slate-855 animate-pulse">
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800" />
                    <div className="space-y-2">
                      <div className="w-24 h-4 bg-slate-100 dark:bg-slate-800 rounded" />
                      <div className="w-36 h-3 bg-slate-100 dark:bg-slate-800 rounded" />
                    </div>
                  </div>
                  <div className="w-44 h-4 bg-slate-100 dark:bg-slate-800 rounded" />
                  <div className="w-16 h-6 bg-slate-100 dark:bg-slate-800 rounded-full" />
                </div>
              ))}
            </div>
          ) : tickets.length === 0 ? (
            /* Empty State */
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
              <div className="w-16 h-16 rounded-2xl bg-brand-50 dark:bg-brand-950/20 text-brand-500 flex items-center justify-center shadow-soft mb-4">
                <AlertCircle size={28} />
              </div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white tracking-tight">No tickets in this folder</h3>
              <p className="mt-1 text-xs text-slate-400 max-w-sm">
                {searchQuery 
                  ? `No search results for "${searchQuery}". Please verify spelling or try another filter.` 
                  : `There are currently no tickets matching the filter "${statusFilter}".`}
              </p>
              {searchQuery ? (
                <button
                  onClick={() => setSearchQuery('')}
                  className="mt-4 px-4 py-2 text-xs font-semibold text-brand-600 bg-brand-50 hover:bg-brand-100 rounded-xl transition-all"
                >
                  Clear Search
                </button>
              ) : (
                <button
                  onClick={onCreateTicketClick}
                  className="mt-4 flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-tr from-brand-500 to-brand-600 rounded-xl shadow-soft hover:scale-[1.02] active:scale-95 transition-all"
                >
                  <Plus size={14} />
                  Submit Ticket
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-800/30 text-[10px] lg:text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      <th className="py-4 px-6">ID</th>
                      <th className="py-4 px-6">Customer</th>
                      <th className="py-4 px-6">Incident Topic</th>
                      <th className="py-4 px-6">Created Date</th>
                      <th className="py-4 px-6">Status</th>
                      <th className="py-4 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-slate-800/35">
                    {tickets.map((ticket) => {
                      // Customer Avatar Initials
                      const initials = ticket.customer_name
                        ? ticket.customer_name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
                        : 'C';

                      // Dynamic Badge Colors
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
                          className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors text-xs lg:text-sm"
                        >
                          <td className="py-4 px-6 font-bold text-slate-800 dark:text-slate-200">
                            {ticket.ticket_id}
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-brand-50 dark:bg-brand-950/30 text-brand-600 dark:text-brand-400 font-semibold text-xs border border-brand-100/30 dark:border-brand-900/10">
                                {initials}
                              </div>
                              <div className="flex flex-col min-w-0">
                                <span className="font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[120px]">{ticket.customer_name}</span>
                                <span className="text-[10px] text-slate-400 truncate max-w-[140px]">{ticket.customer_email}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-6 font-medium max-w-sm truncate text-slate-600 dark:text-slate-400">
                            <div className="flex flex-col">
                              <span className="text-slate-700 dark:text-slate-300 font-semibold truncate max-w-xs">{ticket.subject}</span>
                              <span className="text-[10px] text-slate-400 truncate max-w-xs">{ticket.description}</span>
                            </div>
                          </td>
                          <td className="py-4 px-6 text-slate-400 font-medium">
                            {formatDate(ticket.created_at)}
                          </td>
                          <td className="py-4 px-6">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusColors[ticket.status] || 'bg-slate-50 text-slate-500'}`}>
                              {ticket.status}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right">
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
              </div>

              {/* Mobile Stacked Card View */}
              <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800/35">
                {tickets.map((ticket) => {
                  // Customer Avatar Initials
                  const initials = ticket.customer_name
                    ? ticket.customer_name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
                    : 'C';

                  // Dynamic Badge Colors
                  const statusColors = {
                    'Open': 'bg-sky-50 dark:bg-sky-950/20 text-sky-600 dark:text-sky-400 border-sky-100 dark:border-sky-900/30',
                    'Assigned': 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-900/30',
                    'In Progress': 'bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/30',
                    'Resolved': 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30',
                    'Closed': 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-150 dark:border-slate-700/50'
                  };

                  return (
                    <div 
                      key={ticket.id}
                      className="p-4 space-y-3 hover:bg-slate-50/40 dark:hover:bg-slate-800/10 transition-colors"
                    >
                      {/* Ticket ID & Badge & Link */}
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800 dark:text-slate-200 text-xs">
                          {ticket.ticket_id}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${statusColors[ticket.status] || 'bg-slate-50 text-slate-500'}`}>
                            {ticket.status}
                          </span>
                          <a
                            href={`#/ticket/${ticket.ticket_id}`}
                            onClick={() => setCurrentRoute('ticket-details')}
                            className="inline-flex items-center justify-center p-1 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/30 dark:hover:text-brand-400 transition-all"
                            title="Open Ticket Details"
                          >
                            <ArrowRight size={14} />
                          </a>
                        </div>
                      </div>

                      {/* Customer Contact Details */}
                      <div className="flex items-center gap-2.5 bg-slate-50/50 dark:bg-slate-800/20 p-2 rounded-xl border border-slate-100/40 dark:border-slate-800/20">
                        <div className="flex items-center justify-center w-7 h-7 rounded-full bg-brand-50 dark:bg-brand-950/30 text-brand-600 dark:text-brand-400 font-semibold text-[10px] border border-brand-100/30 dark:border-brand-900/10 shrink-0">
                          {initials}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-semibold text-slate-700 dark:text-slate-300 truncate text-[11px]">{ticket.customer_name}</span>
                          <span className="text-[9px] text-slate-400 truncate">{ticket.customer_email}</span>
                        </div>
                      </div>

                      {/* Description & Subject */}
                      <div className="space-y-0.5">
                        <h4 className="font-semibold text-[11px] text-slate-800 dark:text-slate-200 truncate">
                          {ticket.subject}
                        </h4>
                        <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">
                          {ticket.description}
                        </p>
                      </div>

                      {/* Date Information */}
                      <div className="flex items-center justify-between text-[9px] text-slate-400 font-medium pt-1.5 border-t border-slate-50 dark:border-slate-800/20">
                        <span>Created {formatDate(ticket.created_at)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* 3. Sleek Table Pagination Footer */}
        {totalPages > 1 && !loading && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-50 dark:border-slate-800/40 text-xs">
            <span className="font-medium text-slate-400 dark:text-slate-500">
              Page <span className="text-slate-700 dark:text-slate-300">{currentPage}</span> of <span className="text-slate-700 dark:text-slate-300">{totalPages}</span>
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-800 dark:hover:text-slate-200 transition-all disabled:opacity-40 disabled:hover:bg-white disabled:pointer-events-none text-slate-400"
              >
                <ChevronLeft size={16} />
              </button>
              
              {/* Short numbers rendering */}
              {[...Array(totalPages)].map((_, pageIdx) => {
                const pageNum = pageIdx + 1;
                const isCurrent = currentPage === pageNum;
                return (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`
                      w-7 h-7 rounded-lg text-xs font-bold transition-all
                      ${isCurrent 
                        ? 'bg-brand-500 text-white shadow-soft shadow-brand-200/50' 
                        : 'bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-700 dark:hover:text-slate-300 border border-transparent hover:border-slate-100 dark:hover:border-slate-800'}
                    `}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-800 dark:hover:text-slate-200 transition-all disabled:opacity-40 disabled:hover:bg-white disabled:pointer-events-none text-slate-400"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
