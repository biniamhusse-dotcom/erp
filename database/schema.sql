-- ============================================================
-- MISESO ERP - MYSQL INITIALIZATION SCHEMA (complete, v2)
-- 14 tables: users, projects, boq_items, site_reports, employees,
--            invoices, expenses, attendance, leave_requests,
--            purchase_requests, tenders, documents,
--            notifications, leads
-- Requires MySQL 8.0+ (CHECK constraints, JSON, generated columns)
-- ============================================================

CREATE DATABASE IF NOT EXISTS miseso_erp DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE miseso_erp;

-- ----------------------------------------------------------------
-- 1. USERS / ACCOUNTS
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id            VARCHAR(36)  PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(30)  NOT NULL,
    disabled      TINYINT(1)   DEFAULT 0,
    created_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------
-- 2. EMPLOYEES
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS employees (
    id         VARCHAR(36)  PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    role       VARCHAR(30)  NOT NULL,
    dept       VARCHAR(60)  NOT NULL,
    phone      VARCHAR(40),
    email      VARCHAR(150),
    join_date  DATE,
    salary     DECIMAL(12, 2) DEFAULT 0,
    status     VARCHAR(20)  DEFAULT 'Active'
) ENGINE=InnoDB;

-- ----------------------------------------------------------------
-- 3. PROJECTS
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS projects (
    id             VARCHAR(50)   PRIMARY KEY,
    name           VARCHAR(150)  NOT NULL,
    client         VARCHAR(150)  NOT NULL,
    manager        VARCHAR(100)  NOT NULL,
    site           VARCHAR(150)  NOT NULL,
    start_date     DATE          NOT NULL,
    deadline_date  DATE          NOT NULL,
    progress       INT           DEFAULT 0,
    budget         DECIMAL(15, 2) DEFAULT 0,
    spent          DECIMAL(15, 2) DEFAULT 0,
    status         VARCHAR(30)   DEFAULT 'Planning',
    priority       VARCHAR(20)   DEFAULT 'Medium',
    type           VARCHAR(30)   DEFAULT 'Residential',
    created_at     TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------
-- 4. BOQ ITEMS
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS boq_items (
    id          VARCHAR(36)   PRIMARY KEY,
    project_id  VARCHAR(50)   NOT NULL,
    code        VARCHAR(50)   NOT NULL,
    description TEXT          NOT NULL,
    unit        VARCHAR(10)   NOT NULL,
    qty         DECIMAL(12, 2) DEFAULT 0,
    rate        DECIMAL(15, 2) DEFAULT 0,
    total       DECIMAL(15, 2) AS (qty * rate) STORED,
    status      VARCHAR(30)   DEFAULT 'Pending',
    created_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------
-- 5. SITE REPORTS
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS site_reports (
    id          VARCHAR(36) PRIMARY KEY,
    project_id  VARCHAR(50) NOT NULL,
    date        DATE        NOT NULL,
    type        VARCHAR(30) NOT NULL,
    supervisor  VARCHAR(100) NOT NULL,
    weather     VARCHAR(50) DEFAULT 'Sunny',
    workers     INT         DEFAULT 0,
    progress    INT         DEFAULT 0,
    notes       TEXT,
    created_at  TIMESTAMP   DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------
-- 6. INVOICES
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS invoices (
    id          VARCHAR(50)   PRIMARY KEY,
    project_id  VARCHAR(50)   NOT NULL,
    client      VARCHAR(150)  NOT NULL,
    amount      DECIMAL(15, 2) NOT NULL,
    date        DATE          NOT NULL,
    due_date    DATE          NOT NULL,
    status      VARCHAR(20)   DEFAULT 'Draft',
    method      VARCHAR(20)   DEFAULT 'Bank',
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------
-- 7. EXPENSES
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS expenses (
    id          VARCHAR(36)   PRIMARY KEY,
    project_id  VARCHAR(50)   NOT NULL,
    category    VARCHAR(50)   NOT NULL,
    description TEXT,
    amount      DECIMAL(15, 2) NOT NULL,
    date        DATE          NOT NULL,
    status      VARCHAR(20)   DEFAULT 'Pending',
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------
-- 8. ATTENDANCE
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS attendance (
    id      VARCHAR(36) PRIMARY KEY,
    emp_id  VARCHAR(36) NOT NULL,
    name    VARCHAR(100),
    dept    VARCHAR(60),
    date    DATE        NOT NULL,
    time_in TIME,
    time_out TIME,
    status  VARCHAR(20) DEFAULT 'Present',
    FOREIGN KEY (emp_id) REFERENCES employees(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------
-- 9. LEAVE REQUESTS
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS leave_requests (
    id      VARCHAR(36) PRIMARY KEY,
    emp_name VARCHAR(100) NOT NULL,
    type    VARCHAR(30)  NOT NULL,
    date_from DATE        NOT NULL,
    date_to   DATE        NOT NULL,
    days     INT          NOT NULL,
    reason   TEXT,
    status   VARCHAR(20)  DEFAULT 'Pending'
) ENGINE=InnoDB;

-- ----------------------------------------------------------------
-- 10. PURCHASE REQUESTS
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS purchase_requests (
    id          VARCHAR(50)   PRIMARY KEY,
    project_id  VARCHAR(50)   NOT NULL,
    item        VARCHAR(200)  NOT NULL,
    supplier    VARCHAR(150),
    qty         DECIMAL(12, 2),
    unit        VARCHAR(10),
    rate        DECIMAL(15, 2),
    amount      DECIMAL(15, 2),
    status      VARCHAR(30)   DEFAULT 'Pending',
    requester   VARCHAR(100),
    date        DATE,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------
-- 11. TENDERS
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tenders (
    id             VARCHAR(50)   PRIMARY KEY,
    title          VARCHAR(200)  NOT NULL,
    client         VARCHAR(150)  NOT NULL,
    issue_date     DATE,
    deadline_date  DATE,
    value          DECIMAL(15, 2),
    status         VARCHAR(30)   DEFAULT 'In Prep'
) ENGINE=InnoDB;

-- ----------------------------------------------------------------
-- 12. DOCUMENTS
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS documents (
    id          VARCHAR(36)  PRIMARY KEY,
    name        VARCHAR(300) NOT NULL,
    project_id  VARCHAR(50),
    category    VARCHAR(50),
    size        VARCHAR(20),
    uploaded_by VARCHAR(100),
    date        DATE,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ----------------------------------------------------------------
-- 13. NOTIFICATIONS
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
    id      VARCHAR(36) PRIMARY KEY,
    type    VARCHAR(30) NOT NULL,
    text    TEXT        NOT NULL,
    time    VARCHAR(60) NOT NULL,
    is_read TINYINT(1)  DEFAULT 0
) ENGINE=InnoDB;

-- ----------------------------------------------------------------
-- 14. LEADS / CRM
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS leads (
    id      VARCHAR(36)  PRIMARY KEY,
    name    VARCHAR(200) NOT NULL,
    contact VARCHAR(100),
    phone   VARCHAR(40),
    email   VARCHAR(150),
    source  VARCHAR(40),
    stage   VARCHAR(40)  DEFAULT 'New',
    value   DECIMAL(15, 2) DEFAULT 0,
    owner   VARCHAR(100),
    date    DATE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------
-- INDEXES
-- ----------------------------------------------------------------
CREATE INDEX idx_users_email             ON users(email);
CREATE INDEX idx_employees_role          ON employees(role);
CREATE INDEX idx_employees_dept          ON employees(dept);
CREATE INDEX idx_boq_items_project       ON boq_items(project_id);
CREATE INDEX idx_site_reports_project    ON site_reports(project_id);
CREATE INDEX idx_invoices_project        ON invoices(project_id);
CREATE INDEX idx_invoices_status         ON invoices(status);
CREATE INDEX idx_expenses_project        ON expenses(project_id);
CREATE INDEX idx_attendance_emp          ON attendance(emp_id);
CREATE INDEX idx_attendance_date         ON attendance(date);
CREATE INDEX idx_leave_status            ON leave_requests(status);
CREATE INDEX idx_purchase_requests_proj  ON purchase_requests(project_id);
CREATE INDEX idx_tenders_status          ON tenders(status);
CREATE INDEX idx_documents_project       ON documents(project_id);
CREATE INDEX idx_notifications_read      ON notifications(is_read);
CREATE INDEX idx_leads_stage             ON leads(stage);
