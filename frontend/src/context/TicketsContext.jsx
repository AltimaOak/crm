import React, { createContext, useState, useEffect, useContext } from 'react';
import { toast } from 'react-hot-toast';

const TicketsContext = createContext();

export const useTickets = () => {
  const context = useContext(TicketsContext);
  if (!context) {
    throw new Error('useTickets must be used within a TicketsProvider');
  }
  return context;
};

export const TicketsProvider = ({ children }) => {
  const [tickets, setTickets] = useState([]);
  const [activeTickets, setActiveTickets] = useState([]);
  const [stats, setStats] = useState({
    counts: { Open: 0, Assigned: 0, 'In Progress': 0, Resolved: 0, Closed: 0 },
    total: 0,
    healthPercentage: 100,
    bottleneck: 'Loading stats...'
  });
  const [currentTicket, setCurrentTicket] = useState(null);
  const [currentTicketNotes, setCurrentTicketNotes] = useState([]);
  
  // Filtering & Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit] = useState(8); // items per page
  
  // Loading & Toasts
  const [loading, setLoading] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [toasts, setToasts] = useState([]);
  
  // Dark mode
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  // Settings States with localStorage persistence
  const [agentName, setAgentNameState] = useState(() => {
    return localStorage.getItem('sevaDesk_agentName') || 'John Doe';
  });
  const [agentEmail, setAgentEmailState] = useState(() => {
    return localStorage.getItem('sevaDesk_agentEmail') || 'john.doe@supportflow.com';
  });
  const [slackAlerts, setSlackAlertsState] = useState(() => {
    return localStorage.getItem('sevaDesk_slackAlerts') !== 'false';
  });
  const [emailAlerts, setEmailAlertsState] = useState(() => {
    return localStorage.getItem('sevaDesk_emailAlerts') === 'true';
  });

  const updateAgentProfile = (name, email) => {
    setAgentNameState(name);
    setAgentEmailState(email);
    localStorage.setItem('sevaDesk_agentName', name);
    localStorage.setItem('sevaDesk_agentEmail', email);
  };

  const setSlackAlerts = (checked) => {
    setSlackAlertsState(checked);
    localStorage.setItem('sevaDesk_slackAlerts', checked ? 'true' : 'false');
  };

  const setEmailAlerts = (checked) => {
    setEmailAlertsState(checked);
    localStorage.setItem('sevaDesk_emailAlerts', checked ? 'true' : 'false');
  };

  // Apply dark mode theme class to document element on changes
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(prev => !prev);

  // Custom Toast notifications manager
  const showToast = (message, type = 'success') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    
    // Auto-dismiss after 4 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(toast => toast.id !== id));
    }, 4000);

    // Call react-hot-toast for modern premium notifications
    const toastStyle = {
      borderRadius: '16px',
      fontSize: '13px',
      fontWeight: '600',
    };

    if (type === 'success') {
      toast.success(message, { style: toastStyle });
    } else if (type === 'error') {
      toast.error(message, { style: toastStyle });
    } else {
      toast(message, { style: toastStyle, icon: 'ℹ️' });
    }
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  // 1. GET /api/tickets/stats - Fetch dashboard metrics
  const fetchStats = async (isBackground = false) => {
    try {
      const res = await fetch('/api/tickets/stats');
      const json = await res.json();
      if (json.success) {
        setStats(json.data);
      } else {
        if (!isBackground) showToast(json.error || 'Failed to load stats', 'error');
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
      if (!isBackground) showToast('Network error while loading stats.', 'error');
    }
  };

  // 2. GET /api/tickets - Fetch tickets based on current page/filters
  const fetchTickets = async (isBackground = false) => {
    if (!isBackground) setLoading(true);
    try {
      const query = new URLSearchParams({
        page: currentPage,
        limit,
        status: statusFilter,
        search: searchQuery
      });
      const res = await fetch(`/api/tickets?${query}`);
      const json = await res.json();
      
      if (json.success) {
        setTickets(json.data.tickets);
        setTotalPages(json.data.pagination.pages);
      } else {
        if (!isBackground) showToast(json.error || 'Failed to fetch tickets', 'error');
      }
    } catch (err) {
      console.error('Error fetching tickets:', err);
      if (!isBackground) showToast('Network error while fetching tickets.', 'error');
    } finally {
      if (!isBackground) setLoading(false);
    }
  };

  // 2.5 GET /api/tickets - Fetch recent tickets for the Kanban Board (all stages)
  const fetchActiveTickets = async (isBackground = false) => {
    try {
      // Query with a high limit to get all recent incidents across all stages
      const res = await fetch('/api/tickets?limit=100');
      const json = await res.json();
      
      if (json.success) {
        setActiveTickets(json.data.tickets);
      } else {
        if (!isBackground) showToast(json.error || 'Failed to fetch active queue', 'error');
      }
    } catch (err) {
      console.error('Error fetching active tickets:', err);
      if (!isBackground) showToast('Network error while loading active queue.', 'error');
    }
  };

  // Trigger tickets reload immediately on page or status filter changes
  useEffect(() => {
    fetchTickets();
    fetchActiveTickets();
  }, [currentPage, statusFilter]);

  // Debounce search query updates to prevent race conditions and flashing spinners
  useEffect(() => {
    if (searchQuery === '') {
      fetchTickets(true);
      fetchActiveTickets(true);
      return;
    }

    const delayDebounce = setTimeout(() => {
      fetchTickets(true); // silent background fetch bypasses full-page spinner!
      fetchActiveTickets(true);
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // Background poller running every 6 seconds to keep data live silently
  useEffect(() => {
    fetchStats();
    fetchActiveTickets(true);

    const interval = setInterval(() => {
      fetchStats(true);
      fetchTickets(true);
      fetchActiveTickets(true);
      
      // Also reload current open ticket if any is actively selected
      if (currentTicket) {
        fetchTicketById(currentTicket.ticket_id, true);
      }
    }, 6000);

    return () => clearInterval(interval);
  }, [currentTicket?.ticket_id]);

  // 3. GET /api/tickets/:ticketId - Get full details + notes
  const fetchTicketById = async (ticketId, isBackground = false) => {
    if (!isBackground) setDetailsLoading(true);
    try {
      const res = await fetch(`/api/tickets/${ticketId}`);
      const json = await res.json();
      
      if (json.success) {
        setCurrentTicket(json.data.ticket);
        setCurrentTicketNotes(json.data.notes);
      } else {
        if (!isBackground) showToast(json.error || `Failed to fetch ticket ${ticketId}`, 'error');
      }
    } catch (err) {
      console.error('Error fetching ticket details:', err);
      if (!isBackground) showToast('Network error loading ticket details.', 'error');
    } finally {
      if (!isBackground) setDetailsLoading(false);
    }
  };

  // 4. POST /api/tickets - Create a new support ticket
  const createTicket = async (ticketData) => {
    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ticketData)
      });
      const json = await res.json();
      
      if (json.success) {
        showToast(`Ticket ${json.data.ticket_id} created successfully!`, 'success');
        // Reload list and stats silently
        fetchTickets(true);
        fetchActiveTickets(true);
        fetchStats(true);
        return { success: true, ticket: json.data };
      } else {
        showToast(json.error || 'Failed to create ticket', 'error');
        return { success: false, error: json.error };
      }
    } catch (err) {
      console.error('Error creating ticket:', err);
      showToast('Network error. Failed to create ticket.', 'error');
      return { success: false, error: 'Network error occurred.' };
    }
  };

  // 5. PUT /api/tickets/:ticketId - Update ticket (e.g. status)
  const updateTicketStatus = async (ticketId, status) => {
    try {
      const res = await fetch(`/api/tickets/${ticketId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      const json = await res.json();
      
      if (json.success) {
        showToast(`Ticket ${ticketId} updated to ${status}.`, 'info');
        // Reload active ticket if in detail view, and refresh lists silently
        if (currentTicket && currentTicket.ticket_id === ticketId) {
          fetchTicketById(ticketId, true);
        }
        fetchTickets(true);
        fetchActiveTickets(true);
        fetchStats(true);
        return true;
      } else {
        showToast(json.error || 'Failed to update ticket status', 'error');
        return false;
      }
    } catch (err) {
      console.error('Error updating status:', err);
      showToast('Network error updating ticket status.', 'error');
      return false;
    }
  };

  // 6. POST /api/tickets/:ticketId/notes - Add notes
  const addNote = async (ticketId, noteText) => {
    try {
      const res = await fetch(`/api/tickets/${ticketId}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note_text: noteText })
      });
      const json = await res.json();
      
      if (json.success) {
        showToast('Comment posted successfully.', 'success');
        // Add note to active details
        setCurrentTicketNotes(prev => [json.data, ...prev]);
        fetchStats(true);
        fetchActiveTickets(true);
        return true;
      } else {
        showToast(json.error || 'Failed to add comment', 'error');
        return false;
      }
    } catch (err) {
      console.error('Error adding note:', err);
      showToast('Network error adding note.', 'error');
      return false;
    }
  };

  return (
    <TicketsContext.Provider value={{
      tickets,
      activeTickets,
      stats,
      currentTicket,
      currentTicketNotes,
      searchQuery,
      statusFilter,
      currentPage,
      totalPages,
      loading,
      detailsLoading,
      toasts,
      darkMode,
      agentName,
      agentEmail,
      slackAlerts,
      emailAlerts,
      updateAgentProfile,
      setSlackAlerts,
      setEmailAlerts,
      setSearchQuery,
      setStatusFilter,
      setCurrentPage,
      toggleDarkMode,
      showToast,
      removeToast,
      fetchTickets,
      fetchActiveTickets,
      fetchStats,
      fetchTicketById,
      createTicket,
      updateTicketStatus,
      addNote
    }}>
      {children}
    </TicketsContext.Provider>
  );
};
