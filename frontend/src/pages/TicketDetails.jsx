import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  User, 
  Mail, 
  Calendar, 
  Clock, 
  Send,
  Loader2,
  CheckCircle2,
  Shield,
  MessageSquare,
  AlertTriangle,
  History,
  Play,
  Check,
  Archive
} from 'lucide-react';
import { useTickets } from '../context/TicketsContext';

export default function TicketDetails({ ticketId, setCurrentRoute }) {
  const { 
    currentTicket, 
    currentTicketNotes, 
    detailsLoading, 
    fetchTicketById, 
    updateTicketStatus, 
    addNote 
  } = useTickets();

  const [noteText, setNoteText] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);
  const [showResolutionForm, setShowResolutionForm] = useState(false);
  const [resolutionText, setResolutionText] = useState('');
  const [submittingResolution, setSubmittingResolution] = useState(false);

  // Reload ticket data on mount or when ticketId changes
  useEffect(() => {
    if (ticketId) {
      fetchTicketById(ticketId);
    }
  }, [ticketId]);

  if (detailsLoading || !currentTicket) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 animate-fade-in">
        <Loader2 size={36} className="text-brand-500 animate-spin" />
        <span className="text-sm font-semibold text-slate-400">Loading incident workspace...</span>
      </div>
    );
  }

  // Handle Note Submission
  const handleNoteSubmit = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;

    setSubmittingNote(true);
    const success = await addNote(currentTicket.ticket_id, noteText);
    if (success) {
      setNoteText('');
    }
    setSubmittingNote(false);
  };

  // Handle Status Update
  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    await updateTicketStatus(currentTicket.ticket_id, newStatus);
  };

  // Helper to format date
  const formatDate = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  // Initials for avatar
  const initials = currentTicket.customer_name
    ? currentTicket.customer_name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'C';

  // Badge Color Selection
  const statusColors = {
    'Open': 'bg-sky-50 dark:bg-sky-950/20 text-sky-600 dark:text-sky-400 border-sky-100 dark:border-sky-900/30',
    'Assigned': 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-900/30',
    'In Progress': 'bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/30',
    'Resolved': 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30',
    'Closed': 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-150 dark:border-slate-700/50'
  };

  return (
    <div className="space-y-6 animate-fade-in p-1">
      {/* 1. Breadcrumbs / Go Back Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <a
            href="#/tickets"
            onClick={() => setCurrentRoute('tickets')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft hover:bg-slate-50 dark:hover:bg-slate-850 text-xs font-semibold text-slate-500 dark:text-slate-400 transition-all hover:text-slate-800 dark:hover:text-slate-200"
          >
            <ArrowLeft size={14} />
            Back to Queue
          </a>
          <span className="text-xs text-slate-350">/</span>
          <span className="text-xs font-semibold text-slate-400">{currentTicket.ticket_id}</span>
        </div>

        {/* Phase progress badge */}
        <span className={`px-3 py-1 rounded-full text-xs font-bold border self-start sm:self-auto ${statusColors[currentTicket.status] || 'bg-slate-50 text-slate-500'}`}>
          {currentTicket.status} Status
        </span>
      </div>

      {/* Horizontal Progression Phase Stepper */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-150/40 dark:border-slate-800/60 shadow-soft">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Pipeline Lifecycle</span>
          
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {[
              { key: 'Open', label: 'New' },
              { key: 'Assigned', label: 'Assigned' },
              { key: 'In Progress', label: 'In Progress' },
              { key: 'Resolved', label: 'Resolved' },
              { key: 'Closed', label: 'Closed' }
            ].map((stage, idx, arr) => {
              const stagesKeys = arr.map(s => s.key);
              const currentIdx = stagesKeys.indexOf(currentTicket.status);
              const isCurrent = currentTicket.status === stage.key;
              const isPassed = currentIdx >= idx;
              
              return (
                <React.Fragment key={stage.key}>
                  {idx > 0 && (
                    <div className={`h-0.5 w-4 md:w-8 shrink-0 rounded transition-colors duration-300 ${isPassed ? 'bg-brand-500 dark:bg-brand-400' : 'bg-slate-150 dark:bg-slate-800/80'}`} />
                  )}
                  <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all duration-300 text-[11px] font-bold shrink-0
                    ${isCurrent 
                      ? 'bg-brand-500 border-brand-500 text-white shadow-soft ring-4 ring-brand-100 dark:ring-brand-950/20' 
                      : isPassed
                        ? 'bg-brand-50/50 dark:bg-brand-950/10 border-brand-100 dark:border-brand-900/20 text-brand-600 dark:text-brand-400'
                        : 'bg-slate-50 dark:bg-slate-850/30 border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-500'
                    }
                  `}>
                    <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                    {stage.label}
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Left Side: Ticket Core, Editor, and Activity Timeline (2/3 width) */}
        <div className="xl:col-span-2 space-y-6">
          {/* Incident Description Card */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft space-y-4">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-brand-500 dark:text-brand-400 uppercase tracking-wider">Incident Report</span>
              <h2 className="text-lg lg:text-xl font-bold text-slate-800 dark:text-white tracking-tight leading-tight">
                {currentTicket.subject}
              </h2>
            </div>
            
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850/40 border border-slate-100/50 dark:border-slate-800/30">
              <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">Description</h3>
              <p className="text-xs lg:text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {currentTicket.description}
              </p>
            </div>
          </div>

          {/* Create Agent Note / Comment section */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft space-y-4">
            <h3 className="text-sm lg:text-base font-bold text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
              <MessageSquare size={16} className="text-brand-500" />
              Add Comment
            </h3>
            
            <form onSubmit={handleNoteSubmit} className="space-y-3">
              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Type response, action logs, or private support notes..."
                rows={3}
                className="w-full p-3.5 text-xs lg:text-sm bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-400/20 focus:border-brand-500 transition-all text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500"
                required
              />
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-slate-400 font-medium">Comments automatically write to activity logs.</span>
                <button
                  type="submit"
                  disabled={submittingNote || !noteText.trim()}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-tr from-brand-500 to-brand-600 rounded-xl shadow-soft hover:scale-[1.02] disabled:opacity-40 disabled:scale-100 disabled:pointer-events-none active:scale-95 transition-all"
                >
                  {submittingNote ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Send size={14} />
                  )}
                  Post Comment
                </button>
              </div>
            </form>
          </div>

          {/* 5. Activity Timeline */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft space-y-6">
            <h3 className="text-sm lg:text-base font-bold text-slate-800 dark:text-white tracking-tight flex items-center gap-2 border-b border-slate-50 dark:border-slate-800/40 pb-4">
              <History size={16} className="text-brand-500 animate-spin" style={{ animationDuration: '6s' }} />
              Activity Timeline
            </h3>

            {currentTicketNotes.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">No activity registered for this incident.</div>
            ) : (
              <div className="relative border-l-2 border-slate-100 dark:border-slate-800/80 ml-3 space-y-6">
                {currentTicketNotes.map((note, index) => {
                  const isSystemAlert = note.note_text.includes('status updated') || note.note_text.includes('registered and queued');
                  const eventTime = formatDate(note.created_at);

                  return (
                    <div key={note.id} className="relative pl-6">
                      {/* Timeline dot */}
                      <span className={`
                        absolute -left-[7px] top-1.5 w-3.5 h-3.5 rounded-full ring-4 shadow-sm z-10
                        ${isSystemAlert 
                          ? 'bg-brand-500 ring-brand-50 dark:ring-brand-950/40' 
                          : 'bg-indigo-500 ring-indigo-50 dark:ring-indigo-950/40'}
                      `} />

                      {/* Content block */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                            {isSystemAlert ? <Shield size={11} className="text-brand-400" /> : <User size={11} className="text-indigo-400" />}
                            {isSystemAlert ? 'System Agent' : 'Support Comment'}
                          </span>
                          <span className="text-xs text-slate-350">•</span>
                          <span className="text-[10px] text-slate-400 flex items-center gap-1 font-medium">
                            <Clock size={11} />
                            {eventTime}
                          </span>
                        </div>
                        <p className={`
                          text-xs lg:text-sm leading-relaxed rounded-xl p-3 border
                          ${isSystemAlert
                            ? 'bg-slate-50/50 dark:bg-slate-850/20 border-slate-100 dark:border-slate-800/50 text-slate-500 dark:text-slate-400 font-medium italic'
                            : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 shadow-sm'}
                        `}>
                          {note.note_text}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Quick Controls, Profile, Metadata (1/3 width) */}
        <div className="space-y-6">
          {/* 1. Queue Controls Action Bar */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft space-y-4">
            <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Queue Controls</h3>
            
            <div className="space-y-3">
              {/* Active Step progression */}
              {currentTicket.status === 'Open' && (
                <button
                  onClick={async () => {
                    await updateTicketStatus(currentTicket.ticket_id, 'Assigned');
                  }}
                  className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-gradient-to-tr from-sky-500 to-sky-600 rounded-xl hover:scale-[1.02] transition-all shadow-sm cursor-pointer"
                >
                  <User size={14} />
                  Claim & Assign to Me
                </button>
              )}

              {currentTicket.status === 'Assigned' && (
                <button
                  onClick={async () => {
                    await updateTicketStatus(currentTicket.ticket_id, 'In Progress');
                  }}
                  className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-gradient-to-tr from-indigo-500 to-indigo-600 rounded-xl hover:scale-[1.02] transition-all shadow-sm cursor-pointer"
                >
                  <Play size={14} fill="white" />
                  Begin Investigation
                </button>
              )}

              {currentTicket.status === 'In Progress' && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850/30 border border-slate-100 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500"></span>
                  </span>
                  Active investigation in progress...
                </div>
              )}

              {/* Separate prominent "Resolve Incident" Action for active phases */}
              {(currentTicket.status === 'Open' || currentTicket.status === 'Assigned' || currentTicket.status === 'In Progress') && (
                <div className="pt-2.5 border-t border-slate-50 dark:border-slate-800/40">
                  {!showResolutionForm ? (
                    <button
                      onClick={() => setShowResolutionForm(true)}
                      className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-gradient-to-tr from-emerald-500 to-emerald-600 rounded-xl hover:scale-[1.02] transition-all shadow-sm cursor-pointer"
                    >
                      <CheckCircle2 size={14} />
                      Resolve Incident
                    </button>
                  ) : (
                    <form onSubmit={async (e) => {
                      e.preventDefault();
                      if (!resolutionText.trim()) return;
                      setSubmittingResolution(true);
                      const noteAdded = await addNote(currentTicket.ticket_id, `Resolution Summary:\n${resolutionText}`);
                      if (noteAdded) {
                        await updateTicketStatus(currentTicket.ticket_id, 'Resolved');
                        setResolutionText('');
                        setShowResolutionForm(false);
                      }
                      setSubmittingResolution(false);
                    }} className="space-y-3 animate-fade-in">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Resolution Summary</label>
                        <textarea
                          value={resolutionText}
                          onChange={(e) => setResolutionText(e.target.value)}
                          placeholder="Describe the exact solution, patches applied, or troubleshooting details that resolved this support ticket..."
                          rows={3}
                          className="w-full p-2.5 text-xs bg-slate-50 dark:bg-slate-855 border border-slate-150 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-400/20 focus:border-brand-500 text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500"
                          required
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => { setShowResolutionForm(false); setResolutionText(''); }}
                          className="flex-1 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-350 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={submittingResolution || !resolutionText.trim()}
                          className="flex-1 py-2 text-xs font-bold text-white bg-gradient-to-tr from-emerald-500 to-emerald-600 rounded-xl shadow-soft hover:scale-[1.02] disabled:opacity-40 transition-all flex items-center justify-center gap-1 cursor-pointer"
                        >
                          {submittingResolution ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
                          Confirm
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* Archival and Reopening flows */}
              {currentTicket.status === 'Resolved' && (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/15 border border-emerald-100/30 dark:border-emerald-900/30 text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2 shadow-sm">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                      <CheckCircle2 size={11} />
                    </div>
                    <span>Incident Solved & Resolved</span>
                  </div>

                  <button
                    onClick={async () => {
                      await updateTicketStatus(currentTicket.ticket_id, 'Closed');
                    }}
                    className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-slate-750 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-750 rounded-xl hover:scale-[1.02] transition-all shadow-sm cursor-pointer"
                  >
                    <Archive size={14} />
                    Close & Archive Incident
                  </button>
                  <button
                    onClick={async () => {
                      await updateTicketStatus(currentTicket.ticket_id, 'In Progress');
                    }}
                    className="w-full flex items-center justify-center gap-1.5 px-4 py-1.5 text-xs font-bold text-brand-600 bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/20 dark:hover:bg-brand-900/30 rounded-xl hover:scale-[1.02] transition-all cursor-pointer"
                  >
                    Reopen Ticket
                  </button>
                </div>
              )}

              {currentTicket.status === 'Closed' && (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 text-xs font-bold text-slate-750 dark:text-slate-200 flex items-center gap-2 shadow-sm">
                    <div className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center">
                      <Archive size={11} />
                    </div>
                    <span>Incident Closed & Archived</span>
                  </div>

                  <button
                    onClick={async () => {
                      await updateTicketStatus(currentTicket.ticket_id, 'In Progress');
                    }}
                    className="w-full flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-brand-600 bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/20 dark:hover:bg-brand-900/30 rounded-xl hover:scale-[1.02] transition-all cursor-pointer"
                  >
                    Reopen Ticket
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 2. Customer Profile Card */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft space-y-4">
            <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Customer Profile</h3>
            
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-850/30 border border-slate-100/50 dark:border-slate-800/30">
              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-tr from-brand-400 to-brand-500 text-white font-bold text-sm shadow-soft">
                {initials}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">{currentTicket.customer_name}</span>
                <span className="text-[10px] text-slate-400 truncate">Enterprise Client</span>
              </div>
            </div>

            <div className="space-y-3 text-xs pt-1">
              <div className="flex justify-between items-center text-slate-500">
                <span className="flex items-center gap-1.5"><Mail size={13} /> Email</span>
                <a 
                  href={`mailto:${currentTicket.customer_email}`}
                  className="font-semibold text-brand-600 dark:text-brand-400 hover:underline truncate max-w-[150px]"
                >
                  {currentTicket.customer_email}
                </a>
              </div>
              <div className="flex justify-between items-center text-slate-500">
                <span className="flex items-center gap-1.5"><Shield size={13} /> SLA Tier</span>
                <span className="font-semibold text-slate-700 dark:text-slate-350">Tier 1 Support (24h)</span>
              </div>
            </div>
          </div>

          {/* 3. Ticket Metadata Card */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-soft space-y-4">
            <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Incident Metadata</h3>
            
            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between items-center border-b border-slate-50 dark:border-slate-800/40 pb-2">
                <span className="text-slate-400 font-medium">Ticket ID</span>
                <span className="font-bold text-slate-700 dark:text-slate-250">{currentTicket.ticket_id}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-50 dark:border-slate-800/40 pb-2">
                <span className="text-slate-400 font-medium">Priority</span>
                <span className="font-semibold text-rose-500 flex items-center gap-1">
                  <AlertTriangle size={12} />
                  High
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-slate-400 font-medium flex items-center gap-1"><Calendar size={12} /> Registered</span>
                <span className="font-semibold text-slate-600 dark:text-slate-350 block text-[10px] bg-slate-50 dark:bg-slate-850 p-2 rounded-lg border border-slate-100/50 dark:border-slate-800/50">
                  {formatDate(currentTicket.created_at)}
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-slate-400 font-medium flex items-center gap-1"><Clock size={12} /> Last Modified</span>
                <span className="font-semibold text-slate-600 dark:text-slate-350 block text-[10px] bg-slate-50 dark:bg-slate-850 p-2 rounded-lg border border-slate-100/50 dark:border-slate-800/50">
                  {formatDate(currentTicket.updated_at)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
