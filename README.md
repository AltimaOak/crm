# 🌊 SupportFlow CRM

SupportFlow CRM is a modern, enterprise-grade Support Desk & Customer Relationship Management platform. Designed for high-performance agent workflows, SupportFlow combines seamless real-time syncing, high-fidelity data visualization, and an elegant desktop interface tailored to handle ticket pipelines and agent workloads.

Under the hood, it leverages state-of-the-art native Node.js technologies and modern reactive UI frameworks, offering a lightning-fast experience for both agents and administrators.

---

## ✨ Features

### 📊 Real-Time Agent Dashboard & Kanban Pipeline
*   **Workflow Triage & Analytics**: Instant aggregate metrics showing total tickets, health percentages, and queue breakdowns.
*   **Intelligent Bottleneck Detection**: Automatic pipeline analyzer highlighting queues with excessive backlogs (e.g., triage alerts, density warnings) to help distribute workloads efficiently.
*   **Interactive Kanban Board**: Visual status board allowing agents to view the distribution of incidents across all key stages (*Open*, *Assigned*, *In Progress*, *Resolved*, and *Closed*).
*   **Live Background Syncing**: Passive background polling synchronizes all stats, lists, and open ticket logs every **6 seconds** silently—completely eliminating manual page refreshes.

### 🎫 Robust Ticket & Triage Management
*   **Faceted Live Search**: Search across Customer Names, Email Addresses, Descriptions, Subjects, and unique Ticket IDs simultaneously.
*   **Filtra-Pagination System**: Paginated grid rendering with instant status filter tabs (`All`, `Open`, `Assigned`, etc.) and non-blocking background loading.
*   **Granular Ticket Detail View**: Deep dive into ticket histories including metadata, chronological event trails, and full conversation details.
*   **Actionable Event Log & Notes**: Add internal communication notes, request additional customer information, or trigger status transitions. Status transitions automatically generate native audit logs in the ticket's history timeline.

### 📈 Modern Interactive Analytics
*   **Dynamic Ticket Metrics Charts**: Interactive area charts using `recharts` to map out the registration of tickets and status trends over time.
*   **Incident Breakdown**: Graphical analysis of case resolution performance and distribution by status.

### ⚙️ Premium Settings & System Administration
*   **Agent Profile Personalization**: Localized agent profile details (Name, Email) with seamless `localStorage` persistence.
*   **Alert Routing Preferences**: Granular toggle controls for Slack webhook integration and Email dispatch alerts.
*   **Administrative DB Reset**: One-click wipe-and-seed administrative utility to restore clean default sandbox data instantly.
*   **Integrated Dark Mode**: Eye-friendly glassmorphism dark theme that automatically matches system preferences or toggles instantly with complete browser persistence.

---

## 🛠️ Technology Stack

### Backend
*   **Node.js**: The core runtime.
*   **Express**: High-performance, minimalist framework powering the REST API.
*   **Native SQLite (`node:sqlite`)**: Implemented using the brand new `DatabaseSync` class (introduced in Node.js v22.5.0) which eliminates external C++ bindings. Runs in **WAL (Write-Ahead Logging)** mode for enhanced concurrent reads and writes.
*   **Morgan**: HTTP request logging for development triage.

### Frontend
*   **React 19**: Powered by React's latest fiber architecture.
*   **Vite**: Frontend build system with Hot Module Replacement (HMR).
*   **Tailwind CSS**: Utility-first CSS framework for clean, responsive layout styling.
*   **Framer Motion**: Smooth, premium micro-animations and transition states.
*   **Recharts**: High-fidelity SVG charting library for interactive reporting.
*   **Lucide React**: Clean, modern iconography.
*   **React Hot Toast**: Beautiful, non-intrusive alert and notification overlays.

---

## 📁 Repository Structure

```text
supportflow-crm/
├── backend/                   # Backend Server codebase
│   ├── db/                    # SQLite database scripts
│   │   ├── database.db        # Live SQLite DB file (generated automatically)
│   │   └── schema.js          # SQLite database schema, initial seeds & WAL config
│   ├── .env                   # Server environment configuration
│   ├── package.json           # Backend dependency manifests
│   ├── routes.js              # REST API Router (CRUD and analytics endpoints)
│   └── server.js              # Express application configuration and static asset router
├── frontend/                  # React Frontend codebase
│   ├── public/                # Public assets
│   ├── src/                   # React Application Source code
│   │   ├── components/        # Shared layouts (Navbar, Sidebar, Preloader)
│   │   ├── context/           # Global state manager (TicketsContext.jsx)
│   │   ├── pages/             # Route-level views (Dashboard, Analytics, Settings, etc.)
│   │   ├── App.jsx            # Routing matrix & frame layout
│   │   ├── index.css          # Main Tailwind imports & theme tokens
│   │   └── main.jsx           # App entry point
│   ├── package.json           # Frontend dependency manifests
│   ├── tailwind.config.js     # Tailwind design system configuration
│   └── vite.config.js         # Vite compiler configuration
├── package.json               # Root monorepo manager (workspace coordinator)
└── README.md                  # System Documentation
```

---

## 🚀 Getting Started

### Prerequisites
*   **Node.js**: `v22.5.0` or higher (required to support the native `node:sqlite` module).
*   **npm**: `v10.0.0` or higher.

### Quick Setup

1.  **Clone or Open the Repository**:
    Ensure you are in the project root directory.

2.  **Install All Dependencies**:
    The root `package.json` contains a convenience script to install all packages for both frontend and backend concurrently:
    ```bash
    npm run install:all
    ```

3.  **Configure Environment Variables**:
    Create a `.env` file in the `backend/` directory (or verify it exists):
    ```env
    PORT=5000
    NODE_ENV=development
    ```

4.  **Run the Application**:
    Launch the full development environment. You will run both the frontend and backend servers simultaneously.
    
    *   **To run the Backend server**:
        ```bash
        npm run dev:backend
        ```
        This runs the Express API server on `http://localhost:5000`.
        
    *   **To run the Frontend client**:
        ```bash
        npm run dev:frontend
        ```
        This runs the Vite React development server (typically on `http://localhost:5173` or as configured, and proxies API requests automatically to port `5000`).

---

## 🔌 API Documentation

All routes are prefixed with `/api`.

### Tickets API

| Endpoint | Method | Description | Payload/Query |
| :--- | :---: | :--- | :--- |
| `/api/health` | `GET` | Verifies system health and reports server timestamp. | None |
| `/api/tickets/stats` | `GET` | Fetches aggregate metrics (counts by status, resolution health, active bottlenecks). | None |
| `/api/tickets` | `GET` | Retrieves support tickets. Supports pagination, full-text live search, and status filtering. | Query parameters: `page`, `limit`, `status`, `search` |
| `/api/tickets/:ticketId` | `GET` | Retrieves full details of a specific ticket along with its corresponding notes log. | URL parameter: `ticketId` |
| `/api/tickets` | `POST` | Registers and queues a new support ticket. Status defaults to `Open`. | Body: `customer_name`, `customer_email`, `subject`, `description` |
| `/api/tickets/:ticketId` | `PUT` | Updates ticket details. Transitioning statuses will trigger an automatic event note audit log. | Body (Optional): `status`, `subject`, `description` |
| `/api/tickets/:ticketId/notes` | `POST` | appends a new agent discussion note or internal activity comment to the ticket log. | Body: `note_text` |

### Administrative API

| Endpoint | Method | Description | Payload |
| :--- | :---: | :--- | :--- |
| `/api/db/reset` | `POST` | Admin utility to wipe the SQLite DB entirely and seed clean sandbox cases. | None |

---

## 🔒 Security & Optimization Best Practices

*   **Database Concurrency**: The SQLite engine operates in WAL mode, facilitating high-speed concurrent lookups while background writes are active.
*   **Search Optimization**: SQL query parameters are fully prepared and tokenized in `routes.js` to mitigate SQL injection vulnerabilities while ensuring lightweight memory lookups.
*   **Debounced Input Filtering**: Search inputs in the UI are throttled by a 300ms debounce loop. This avoids server hammering, preventing race conditions or flashing loaders while typing.
*   **Clean Dependency Tree**: The server has zero heavyweight external compiler dependencies due to standard native SQLite bindings, guaranteeing immediate start times and clean memory footprints.
