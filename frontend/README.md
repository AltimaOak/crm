# 💻 SupportFlow CRM - Frontend Client

This directory contains the reactive frontend dashboard for **SupportFlow CRM**, built with **React 19**, **Vite**, and styled using premium dark-theme elements with **Tailwind CSS**. 

The frontend has been meticulously crafted to support continuous workflow synchronization, dynamic charting, interactive Kanban views, and persistent localization settings.

---

## 🚀 Key Client Features

### 📊 Real-Time Triage & Metrics
*   **KPI Scorecards**: Track open queues, assigned tickets, resolved incidents, closed tickets, and overall customer satisfaction (health index) at a glance.
*   **Bottleneck Banner**: An intelligent diagnostic alert system that automatically notifies agents if unassigned tickets build up or if specific queues are dense.
*   **Active Kanban Board**: A pipeline visualizer showing a quick distribution of current tickets across status queues (*Open*, *Assigned*, *In Progress*, *Resolved*, and *Closed*).

### 🔍 Advanced Ticket Lists
*   **Faceted Live Search**: Instantly query tickets by Customer Name, Customer Email, Subject, Ticket ID (`SF-XXXX`), or full-text Description.
*   **Status Filter Tabs**: Seamlessly switch between pipeline stages (`All`, `Open`, `Assigned`, etc.) with automatic visual updates.
*   **Dynamic Pagination**: Beautiful, lightweight next/prev page controllers linked with debounced background syncs.

### 💬 Deep Ticket Dialog & Conversation Log
*   **Audit Trail Log**: Fully detailed page showcasing customer details, full incident descriptions, and chronological event timelines.
*   **Automatic Event Notes**: Every status update made by the agent dynamically generates a system-labeled activity note within the ticket's conversation history.
*   **Agent Notes**: Post comments and record internal details directly from the ticket view.

### ⚙️ Settings, Customization & Themes
*   **Agent Local Profiles**: Personalize active agent details (Name & Email) with immediate browser persistence.
*   **System Alert Routing**: Direct toggle switches to enable or disable webhook integrations for Slack notifications and email alerts.
*   **Administrative Panel**: Contains instant SQLite database wipe-and-reseed controls to restore testing environments cleanly.
*   **Dark Mode Engine**: An elegant glassmorphism dark-theme styled system that supports native system preference matching and localized toggling.

---

## 🛠️ Main Libraries & Packages

*   **Framer Motion (`^11.18.2`)**: Powers buttery-smooth entrance transitions, layout animations, and modal state transitions.
*   **Recharts (`^2.15.0`)**: Renders custom responsive area charts mapping support ticket intake velocity and queue trends.
*   **Lucide React (`^0.474.0`)**: Modern, high-resolution vector icons mapping actions and stages cleanly.
*   **React Hot Toast (`^2.6.0`)**: Sleek, non-blocking toast notifications positioned at the top-right overlay.
*   **React Router Dom (`^7.16.0`)**: Declarative client-side routing.

---

## 📂 Internal Directory Layout

*   `src/components/`: Common interface wrappers.
    *   `Navbar.jsx` - Primary header containing real-time clock, page indicators, agent badge, and dark mode toggle.
    *   `Sidebar.jsx` - Main navigability panel hosting the links, logo, and active workspace toggles.
    *   `Preloader.jsx` - Animated landing preloader introducing the SupportFlow shell on startup.
*   `src/context/`: State Management.
    *   `TicketsContext.jsx` - The global application state manager. Handles state storage, live **6-second background polling**, search debouncing, custom toast alerts, and theme engine integrations.
*   `src/pages/`: Main page components.
    *   `Dashboard.jsx` - Real-time statistics, active queue diagnostics, and the interactive Kanban pipeline.
    *   `AllTickets.jsx` - Paginated grid with live search inputs, status pill filters, and active lists.
    *   `TicketDetails.jsx` - Ticket overview, chronological notes trail, status toggles, and direct comment entry forms.
    *   `Analytics.jsx` - Charts showcasing tickets generated over time and status distributions.
    *   `Settings.jsx` - Configuration panels for user profiles, notification alerts, and database recovery.
    *   `Login.jsx` - Secure, elegant gateway login portal.

---

## 🏃 Running the Client Standalone

Make sure to install dependencies from the root directory first (`npm run install:all`).

To run the Vite development server independently:
```bash
npm run dev
```
By default, the client dev server proxies API calls targeting `/api` to the backend running at `http://localhost:5000` (defined in `vite.config.js`).
