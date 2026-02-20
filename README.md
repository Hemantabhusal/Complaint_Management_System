# Complaint Management System (CMS)

A role-based web application for managing complaints, assets (items), and maintenance tasks. Built with **Node.js, Express, MySQL, and React (Material UI)**.

## Features

*   **Role-Based Access Control (RBAC):**
    *   **Superadmin:** Creates Users, manages everything.
    *   **Manager:** Creates Items, manages Complaints, assigns Tasks.
    *   **Service Personnel:** Views and completes assigned Tasks.
*   **Asset Management:** Track Items (e.g., Printers, Servers) and their responsible managers.
*   **Complaint Tracking:** File complaints against specific items.
*   **Task Assignment:** Managers convert complaints into tasks for specific workers.
*   **Dark Mode:** Toggleable UI theme.

## 🛠 Tech Stack

*   **Backend:** Node.js, Express.js
*   **Database:** MySQL (Relational)
*   **Frontend:** React (Vite), Material UI (MUI), Axios
*   **Security:** bcryptjs (Password hashing), express-session (Cookie-based auth)

## Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/Hemantabhusal/Complaint_Management_System
    cd Complaint_Management_System
    ```

2.  **Install Backend Dependencies:**
    ```bash
    npm install
    ```

3.  **Environment Setup:**
    Create a `.env` file in the root directory by copying the example:
    ```bash
    cp .env.example .env
    ```
    Open `.env` and fill in your MySQL credentials:
    ```ini
    DB_HOST=localhost
    DB_USER=your_mysql_user
    DB_PASSWORD=your_mysql_password
    DB_NAME=cms
    PORT=3000
    SESSION_SECRET=your_secret_key
    ```
    *Ensure you have a MySQL server running and the user has permissions to create databases.*

4.  **Initialize the Database:**
    ```bash
    node database/init_mysql.js
    ```
    *This creates the `cms` database, tables, and seeds the Superadmin account.*

5.  **Install Frontend Dependencies:**
    ```bash
    cd client
    npm install
    cd ..
    ```

## Running the Application

**Terminal 1 (Backend):**
```bash
node server.js
```
*Server runs on `http://localhost:3000`*

**Terminal 2 (Frontend):**
```bash
cd client
npm run dev
```
*Client runs on `http://localhost:5173`*

## Default Credentials

- **Username:** `admin`
- **Password:** `admin123`
- **Role:** Superadmin

---

## User Flow (How to Test)

#### Step 1: Setup (Superadmin)
- Log in as `admin`
- Go to **Users**
- Create two users:
  1. `bob` — Role: **Manager**
  2. `alice` — Role: **Service Personnel**

---

#### Step 2: Define Items (Manager – `bob`)
- Log out and log in as `bob`
- Go to **Items**
- Create an item named **"Office Wi-Fi"**

---

#### Step 3: File a Complaint (Any User)
- Go to **Complaints**
- Click **File Complaint**
- Select **Office Wi-Fi**
- Description: *"It is very slow today."*

Result: A new complaint is created with status **Open**

---

#### Step 4: Assign Task (Manager – `bob`)
- While logged in as `bob`, open the complaint
- Click **Assign Task**
- Assign to `alice`
- Task description: *"Please restart the router."*

Result: A task is created and linked to the complaint

---

#### Step 5: Resolve Task (Service Personnel – `alice`)
- Log in as `alice`
- Open **Tasks**
- Update task status:
  - `Pending` → `In Progress` → `Done`

---

#### Step 6: Close Complaint (Manager – `bob`)
- Log back in as `bob`
- Verify task status is **Done**
- Mark the complaint as **Resolved**

Result: The complaint lifecycle is completed

---

## Roles & Responsibilities

| Role               | Responsibility     | Permissions |
|--------------------|--------------------|-------------|
| **Superadmin**     | System setup       | Create users, view all items, complaints, and tasks |
| **Manager**        | Coordination       | Create items, view complaints, assign tasks |
| **Service Personnel** | Execution       | View assigned tasks and update task status |

> **Note:** Any user can file a complaint, but only a **Manager** can convert it into an actionable task.

---

## Intended Behavior & Notes


*   **Security:** Passwords are never stored in plain text. Sessions expire after 1 hour.
*   **Data Integrity:**
    *   You cannot delete Users or Items in this MVP (to prevent breaking historical data).
    *   A Complaint is only "Resolved" when the Manager says so, even if the Task is "Done".
*   **Scalability:** The SQLite database file (`database/cms.db`) can be replaced with PostgreSQL or MySQL by changing the database connection logic in `server.js` and `database/init.js`.

## Future Improvements
*   Email notifications for task assignments.
*   Image uploads for complaints.
*   "My Profile" page to change passwords.
*   Delete/Archive functionality for old data.


## Quick Start (bash scripts(start.sh, stop.sh) for instant lunch)
### Inside the `cuddle memory` codespace.
We have docker installed.
1. docker start cms-mysql
2. node server.js
3. cd client
    1. npm run dev

### bash script for above(quick start)
Assuming node modules are installed and executable permission provided to script(stop.sh, start.sh) files.
1. start -> ./start.sh
2. stop(docker, servers) -> ./stop.sh