# Gemini Project Context - Complaint Management System (CMS)

This file serves as a memory checkpoint for future AI sessions to understand the current state of development.

## 📅 Last Session Status: Friday, January 23, 2026
**Status:** MVP Substantially Complete & Functional.

## 🏗 Project Architecture
*   **Backend:** Node.js + Express.
    *   **Port:** 3000 (Configured in `.env`)
    *   **Auth:** Session-based (express-session) + bcryptjs hashing.
    *   **CORS:** Enabled for `http://localhost:5173`.
*   **Database:** MySQL (Database: `cms`).
    *   **User:** `webapp`
    *   **Tables:** `users`, `items`, `complaints`, `tasks` (Connected via Foreign Keys).
*   **Frontend:** React (Vite) + Material UI.
    *   **Port:** 5173
    *   **Features:** Role-based dashboards, Dark/Light mode toggle, Modal-driven CRUD.

## 🔑 Access Credentials (Dev)
*   **Superadmin:** `admin` / `admin123`
*   **Manager (Suggested):** `bob` / `bob123` (Create via Superadmin)
*   **Service Personnel (Suggested):** `alice` / `alice123` (Create via Superadmin)

## ⚙️ Environment Configuration
*   `.env` file is used for database credentials and session secrets.
*   Initialization script: `node database/init_mysql.js`.

## 🛠 Active Features
1.  **RBAC Logic:** UI tabs and API endpoints are filtered by user role (Superadmin, Manager, Service Personnel).
2.  **Workflow:** Items → Complaints → Tasks assignment → Completion → Resolution.
3.  **Theme:** Dynamic switch between light and dark themes using MUI's `ThemeProvider`.

## 📌 Next Steps / Pending Features
1.  **Analytics:** Implement the "Analytics Dashboard" mentioned in the original PDF (aggregation of yearly/monthly task completions).
2.  **Search/Filter:** Add search bars to the tables in the React dashboard.
3.  **Persistence:** Save the Dark Mode preference to `localStorage`.
4.  **Profile Page:** Allow users to change their password or update their full name.
5.  **Notifications:** Add a toast/snackbar notification system for API successes/failures.

## 📂 Key Files
*   `server.js`: API routes and server config (MySQL).
*   `database/init_mysql.js`: MySQL Schema definition and seeding.
*   `.env`: Database and session environment variables.
*   `client/src/App.jsx`: Global state, auth checking, and theme logic.
*   `client/src/pages/Dashboard.jsx`: Main UI logic for all roles.
