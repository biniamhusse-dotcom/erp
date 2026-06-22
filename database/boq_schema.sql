-- ============================================================
-- MISESO ERP - BOQ RELATIONAL SCHEMA (MySQL 8.0+)
-- Requires: MySQL 8.0+ (for CHECK constraint, generated columns)
-- ============================================================

CREATE TABLE IF NOT EXISTS boq_items (
    id              CHAR(36)        NOT NULL DEFAULT (UUID()),
    project_id      VARCHAR(50)     NOT NULL,
    code            VARCHAR(50)     NOT NULL,
    description     TEXT            NOT NULL,
    unit            VARCHAR(10)     NOT NULL,
    qty             DECIMAL(12, 2)  NOT NULL DEFAULT 0.00,
    rate            DECIMAL(15, 2)  NOT NULL DEFAULT 0.00,
    total           DECIMAL(15, 2)  AS (qty * rate) STORED,
    status          VARCHAR(30)     NOT NULL DEFAULT 'Pending',
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_boq_items_project (project_id),
    CONSTRAINT fk_boq_items_project
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    CONSTRAINT chk_boq_items_qty  CHECK (qty  >= 0),
    CONSTRAINT chk_boq_items_rate CHECK (rate >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
