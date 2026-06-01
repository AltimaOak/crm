const express = require('express');
const router = express.Router();
const { db } = require('./db/schema');

// Utility to generate a new ticket ID (e.g. SF-1013)
function generateTicketId() {
  const lastTicket = db.prepare('SELECT ticket_id FROM tickets ORDER BY id DESC LIMIT 1').get();
  if (!lastTicket) {
    return 'SF-1001';
  }
  const match = lastTicket.ticket_id.match(/SF-(\d+)/);
  if (match) {
    const nextNum = parseInt(match[1], 10) + 1;
    return `SF-${nextNum}`;
  }
  return 'SF-' + Math.floor(Math.random() * 10000);
}

// 1. GET /api/tickets/stats - Fetch pipeline aggregate counts and bottleneck insights
router.get('/tickets/stats', (req, res) => {
  try {
    const statusCounts = db.prepare(`
      SELECT status, COUNT(*) as count 
      FROM tickets 
      GROUP BY status
    `).all();

    const countsMap = {
      'Open': 0,
      'Assigned': 0,
      'In Progress': 0,
      'Resolved': 0,
      'Closed': 0
    };

    statusCounts.forEach(row => {
      if (countsMap[row.status] !== undefined) {
        countsMap[row.status] = row.count;
      }
    });

    const totalTickets = db.prepare('SELECT COUNT(*) as count FROM tickets').get().count;

    // Calculate ticket health % (Resolved + Closed out of total)
    const completedCount = countsMap['Resolved'] + countsMap['Closed'];
    const healthPercentage = totalTickets > 0 ? Math.round((completedCount / totalTickets) * 100) : 100;

    // Determine Bottlenecks
    let bottleneck = 'No major bottlenecks detected. Workflow is healthy.';
    if (countsMap['Open'] > 5) {
      bottleneck = 'High volume of unassigned tickets. Queue triage recommended.';
    } else if (countsMap['In Progress'] > 4) {
      bottleneck = 'Workload density is high in the In Progress queue. Consider dispersing load.';
    } else if (countsMap['Assigned'] > 4) {
      bottleneck = 'Assigned tickets are backing up. Transition agents to commence work.';
    }

    res.json({
      success: true,
      data: {
        counts: countsMap,
        total: totalTickets,
        healthPercentage,
        bottleneck
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 2. GET /api/tickets - Get all tickets with filtering, search, and pagination
router.get('/tickets', (req, res) => {
  try {
    const { search, status, page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let queryStr = 'SELECT * FROM tickets WHERE 1=1';
    let countQueryStr = 'SELECT COUNT(*) as count FROM tickets WHERE 1=1';
    const params = [];

    // Filter by status
    if (status && status !== 'All') {
      queryStr += ' AND status = ?';
      countQueryStr += ' AND status = ?';
      params.push(status);
    }

    // Live search (customer_name, customer_email, subject, ticket_id, description)
    if (search) {
      const searchPattern = `%${search}%`;
      queryStr += ' AND (customer_name LIKE ? OR customer_email LIKE ? OR subject LIKE ? OR ticket_id LIKE ? OR description LIKE ?)';
      countQueryStr += ' AND (customer_name LIKE ? OR customer_email LIKE ? OR subject LIKE ? OR ticket_id LIKE ? OR description LIKE ?)';
      params.push(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern);
    }

    // Get total count
    const totalCountRow = db.prepare(countQueryStr).get(...params);
    const total = totalCountRow.count;

    // Sort by created_at descending and paginate
    queryStr += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    const finalParams = [...params, parseInt(limit), offset];

    const tickets = db.prepare(queryStr).all(...finalParams);

    res.json({
      success: true,
      data: {
        tickets,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)) || 1
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. GET /api/tickets/:ticketId - Get specific ticket + its notes
router.get('/tickets/:ticketId', (req, res) => {
  try {
    const { ticketId } = req.params;
    
    const ticket = db.prepare('SELECT * FROM tickets WHERE ticket_id = ?').get(ticketId);
    if (!ticket) {
      return res.status(404).json({ success: false, error: `Ticket ${ticketId} not found.` });
    }

    const notes = db.prepare('SELECT * FROM notes WHERE ticket_id = ? ORDER BY created_at DESC').all(ticketId);

    res.json({
      success: true,
      data: {
        ticket,
        notes
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 4. POST /api/tickets - Create a new support ticket
router.post('/tickets', (express.json()), (req, res) => {
  try {
    const { customer_name, customer_email, subject, description } = req.body;

    if (!customer_name || !customer_email || !subject || !description) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: customer_name, customer_email, subject, description.'
      });
    }

    const ticket_id = generateTicketId();
    const created_at = new Date().toISOString();
    const updated_at = created_at;
    const status = 'Open';

    const insert = db.prepare(`
      INSERT INTO tickets (ticket_id, customer_name, customer_email, subject, description, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insert.run(ticket_id, customer_name, customer_email, subject, description, status, created_at, updated_at);
    
    // Create initial activity note
    db.prepare('INSERT INTO notes (ticket_id, note_text, created_at) VALUES (?, ?, ?)')
      .run(ticket_id, 'Ticket successfully registered and queued. Status set to Open.', created_at);

    const newTicket = db.prepare('SELECT * FROM tickets WHERE ticket_id = ?').get(ticket_id);

    res.status(201).json({
      success: true,
      data: newTicket
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 5. PUT /api/tickets/:ticketId - Update ticket details (specifically status)
router.put('/tickets/:ticketId', (express.json()), (req, res) => {
  try {
    const { ticketId } = req.params;
    const { status, subject, description } = req.body;

    const ticket = db.prepare('SELECT * FROM tickets WHERE ticket_id = ?').get(ticketId);
    if (!ticket) {
      return res.status(404).json({ success: false, error: `Ticket ${ticketId} not found.` });
    }

    const currentStatus = ticket.status;
    const newStatus = status || currentStatus;
    const newSubject = subject || ticket.subject;
    const newDesc = description || ticket.description;
    const updated_at = new Date().toISOString();

    db.prepare(`
      UPDATE tickets 
      SET status = ?, subject = ?, description = ?, updated_at = ? 
      WHERE ticket_id = ?
    `).run(newStatus, newSubject, newDesc, updated_at, ticketId);

    // If status changed, log an activity note automatically
    if (status && status !== currentStatus) {
      db.prepare('INSERT INTO notes (ticket_id, note_text, created_at) VALUES (?, ?, ?)')
        .run(ticketId, `Ticket status updated from "${currentStatus}" to "${newStatus}" by system agent.`, updated_at);
    }

    const updatedTicket = db.prepare('SELECT * FROM tickets WHERE ticket_id = ?').get(ticketId);

    res.json({
      success: true,
      data: updatedTicket
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 6. POST /api/tickets/:ticketId/notes - Add notes/comments
router.post('/tickets/:ticketId/notes', (express.json()), (req, res) => {
  try {
    const { ticketId } = req.params;
    const { note_text } = req.body;

    if (!note_text) {
      return res.status(400).json({ success: false, error: 'Note text is required.' });
    }

    const ticket = db.prepare('SELECT * FROM tickets WHERE ticket_id = ?').get(ticketId);
    if (!ticket) {
      return res.status(404).json({ success: false, error: `Ticket ${ticketId} not found.` });
    }

    const created_at = new Date().toISOString();

    const insert = db.prepare(`
      INSERT INTO notes (ticket_id, note_text, created_at) 
      VALUES (?, ?, ?)
    `);
    
    const result = insert.run(ticketId, note_text, created_at);

    // Also touch updated_at in tickets
    db.prepare('UPDATE tickets SET updated_at = ? WHERE ticket_id = ?').run(created_at, ticketId);

    const newNote = db.prepare('SELECT * FROM notes WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json({
      success: true,
      data: newNote
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 7. POST /api/db/reset - Administrative DB wipe & restore seeds
router.post('/db/reset', (req, res) => {
  try {
    const { initDatabase } = require('./db/schema');
    
    // Disable constraints and drop tables
    db.exec('PRAGMA foreign_keys = OFF');
    db.exec('DROP TABLE IF EXISTS notes');
    db.exec('DROP TABLE IF EXISTS tickets');
    db.exec('PRAGMA foreign_keys = ON');

    // Re-create schema and seed
    initDatabase();

    res.json({
      success: true,
      message: 'SQLite database wiped and reset to default seeded values.'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
