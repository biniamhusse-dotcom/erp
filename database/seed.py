"""
MISESO ERP - RELATIONAL DATABASE SEEDER (COMPLETE)
Populates all 14 tables with the same demo data the JS seed used
to write to localStorage, but now in MySQL.

Usage:  pip install bcrypt mysql-connector-python
        python database/seed.py
"""
import sys
import os
import uuid
import datetime

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../backend/python')))
from config.db import get_db_connection

try:
    import bcrypt
    DEMO_HASH = bcrypt.hashpw(b"demo1234", bcrypt.gensalt(rounds=12)).decode("utf-8")
except ImportError:
    DEMO_HASH = "$2y$12$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy"
    print("WARN: 'bcrypt' not installed — using static demo hash.")

# =============================================================================
# HELPERS
# =============================================================================
TODAY = datetime.date.today().isoformat()
def new_id():
    return str(uuid.uuid4())

# =============================================================================
# SEED DATA
# =============================================================================
USERS = [
    ('u-ceo',  'Samuel Hussen',      'ceo@miseso.et',          'ceo'),
    ('u-gm',   'Henok Tadesse',       'gm@miseso.et',           'g_manager'),
    ('u-om',   'Bethel Tesfaye',      'om@miseso.et',           'o_manager'),
    ('u-pm',   'Yonas Alemu',         'pm@miseso.et',           'p_manager'),
    ('u-ea',   'Hanna Bekele',        'ea@miseso.et',           'ex_assistant'),
    ('u-hr',   'Meron Solomon',       'hr@miseso.et',           'hr'),
    ('u-fin',  'Dawit Mengistu',      'finance@miseso.et',      'finance'),
    ('u-boq',  'Abel Girma',          'boq@miseso.et',          'boq'),
    ('u-meas', 'Tsion Haile',         'measurement@miseso.et',  'measurement'),
    ('u-des',  'Kalkidan Arega',      'design@miseso.et',       'designer'),
    ('u-proc', 'Tariku Worku',        'procurement@miseso.et',  'procurement'),
    ('u-pur',  'Selamawit Asfaw',     'purchaser@miseso.et',    'purchaser'),
    ('u-tnd',  'Yared Bekele',        'tender@miseso.et',       'tender'),
    ('u-ss',   'Mulugeta Tesfa',      'site@miseso.et',         'site_super'),
    ('u-sc',   'Robel Fekadu',        'sitecoord@miseso.et',    'site_coord'),
    ('u-drv',  'Asfaw Kebede',        'driver@miseso.et',       'driver'),
    ('u-rec',  'Eden Tesfaye',        'reception@miseso.et',    'reception'),
    ('u-it',   'Nahom Tesfaye',       'it@miseso.et',           'it_admin'),
    ('u-mkt',  'Bethlehem Teshome',   'marketing@miseso.et',    'marketer'),
    ('u-cli',  'Aster Resorts Group', 'client@asterresorts.et', 'client'),
]

EMPLOYEES = [
    ('Samuel Hussen',    'ceo',          'Executive',   '+251 91 100 0001', 'ceo@miseso.et',     '2018-04-12', 95000, 'Active'),
    ('Henok Tadesse',    'g_manager',    'Executive',   '+251 91 100 0002', 'gm@miseso.et',      '2019-01-10', 72000, 'Active'),
    ('Bethel Tesfaye',   'o_manager',    'Operations',  '+251 91 100 0003', 'om@miseso.et',      '2019-06-22', 60000, 'Active'),
    ('Yonas Alemu',      'p_manager',    'Project',     '+251 91 100 0004', 'pm@miseso.et',      '2020-03-15', 55000, 'Active'),
    ('Hanna Bekele',     'ex_assistant', 'Executive',   '+251 91 100 0005', 'ea@miseso.et',      '2021-02-01', 28000, 'Active'),
    ('Meron Solomon',    'hr',           'HR',          '+251 91 100 0006', 'hr@miseso.et',      '2020-09-09', 32000, 'Active'),
    ('Dawit Mengistu',   'finance',      'Finance',     '+251 91 100 0007', 'finance@miseso.et', '2019-11-25', 48000, 'Active'),
    ('Abel Girma',       'boq',          'BOQ',         '+251 91 100 0008', 'boq@miseso.et',     '2021-05-10', 38000, 'Active'),
    ('Tsion Haile',      'measurement',  'BOQ',         '+251 91 100 0009', 'meas@miseso.et',    '2022-01-15', 32000, 'Active'),
    ('Kalkidan Arega',   'designer',     'Design',      '+251 91 100 0010', 'design@miseso.et',  '2020-08-04', 45000, 'Active'),
    ('Tariku Worku',     'procurement',  'Procurement', '+251 91 100 0011', 'proc@miseso.et',    '2020-04-19', 36000, 'Active'),
    ('Selamawit Asfaw',  'purchaser',    'Procurement', '+251 91 100 0012', 'pur@miseso.et',     '2021-09-30', 26000, 'Active'),
    ('Yared Bekele',     'tender',       'Tender',      '+251 91 100 0013', 'tender@miseso.et',  '2021-07-12', 38000, 'Active'),
    ('Mulugeta Tesfa',   'site_super',   'Site',        '+251 91 100 0014', 'site@miseso.et',    '2020-11-08', 30000, 'Active'),
    ('Robel Fekadu',     'site_coord',   'Site',        '+251 91 100 0015', 'sc@miseso.et',      '2022-03-20', 26000, 'Active'),
    ('Asfaw Kebede',     'driver',       'Logistics',   '+251 91 100 0016', 'driver@miseso.et',  '2019-08-15', 18000, 'Active'),
    ('Eden Tesfaye',     'reception',    'Admin',       '+251 91 100 0017', 'rec@miseso.et',     '2022-06-01', 16000, 'Active'),
    ('Nahom Tesfaye',    'it_admin',     'Admin',       '+251 91 100 0018', 'it@miseso.et',      '2021-04-22', 34000, 'Active'),
    ('Bethlehem Tesh.',  'marketer',     'Marketing',   '+251 91 100 0019', 'mkt@miseso.et',     '2022-10-10', 28000, 'Active'),
    ('Hailemariam A.',   'site_super',   'Site',        '+251 91 100 0020', 'haile@miseso.et',   '2020-02-14', 30000, 'On Leave'),
]

PROJECTS = [
    ('PRJ-001', 'Aster Resort — Presidential Suite',  'Aster Resorts Group',  'Yonas Alemu', 'Bole',        '2025-09-01', '2026-08-30', 62, 12500000, 7400000, 'In Progress', 'High',   'Hospitality'),
    ('PRJ-002', 'Hillside Villa — Full Interior',      'Mr. Solomon Tadesse',  'Yonas Alemu', 'CMC',         '2025-11-15', '2026-09-30', 35,  6800000, 2100000, 'In Progress', 'Medium', 'Residential'),
    ('PRJ-003', 'Skyline Tower — Penthouse',           'Ahadu Real Estate',    'Yonas Alemu', 'Sarbet',      '2026-01-10', '2026-12-15', 18, 14200000, 1900000, 'In Progress', 'High',   'Residential'),
    ('PRJ-004', 'Embassy Lounge — Refurbishment',      'Embassy of Norway',    'Yonas Alemu', 'Old Airport', '2026-03-01', '2026-07-31', 80,  4200000, 3100000, 'In Progress', 'Medium', 'Commercial'),
    ('PRJ-005', 'Heritage Boutique Hotel — Phase 2',   'Heritage Hospitality', 'Yonas Alemu', 'Piassa',      '2025-06-01', '2026-05-30', 92,  9800000, 9000000, 'Nearly Done', 'High',   'Hospitality'),
    ('PRJ-006', 'Sarbet Office — Fit-out',              'Kaizen Tech',          'Yonas Alemu', 'Sarbet',      '2026-05-15', '2026-09-30',  8,  3200000,  250000, 'Planning',    'Low',    'Commercial'),
]

BOQ = [
    ('PRJ-001', 'A-101', 'Italian marble flooring — Presidential Suite',  'm²',  320, 18500, 'Approved'),
    ('PRJ-001', 'A-102', 'Custom walnut wall paneling',                    'm²',  180, 12000, 'Approved'),
    ('PRJ-001', 'A-103', 'Brass-inlay ceiling detail',                     'pcs',  12, 95000, 'Pending'),
    ('PRJ-002', 'B-201', 'Solid oak herringbone parquet',                  'm²',  250,  9200, 'Approved'),
    ('PRJ-002', 'B-202', 'Bathroom mosaic — handmade',                     'm²',   64, 14500, 'Pending'),
    ('PRJ-003', 'C-301', 'Penthouse smart-glass partition',                'm²',   48, 32000, 'Pending'),
    ('PRJ-003', 'C-302', 'Designer chandelier (custom)',                   'pcs',   3,480000, 'Approved'),
    ('PRJ-004', 'D-401', 'Acoustic wall fabric — lounge',                  'm²',  120,  6500, 'Approved'),
    ('PRJ-005', 'E-501', 'Heritage restoration — plaster moulding',        'lm',  220,  4500, 'Approved'),
]

INVOICES = [
    ('INV-2601', 'PRJ-001', 'Aster Resorts Group',  2500000, '2026-04-12', '2026-05-12', 'Paid',    'Bank'),
    ('INV-2602', 'PRJ-001', 'Aster Resorts Group',  2500000, '2026-05-12', '2026-06-12', 'Sent',    'Bank'),
    ('INV-2603', 'PRJ-002', 'Mr. Solomon Tadesse',  1200000, '2026-04-22', '2026-05-22', 'Overdue', 'Cheque'),
    ('INV-2604', 'PRJ-003', 'Ahadu Real Estate',     900000, '2026-05-10', '2026-06-10', 'Draft',   'Bank'),
    ('INV-2605', 'PRJ-004', 'Embassy of Norway',    1800000, '2026-05-18', '2026-06-18', 'Paid',    'Bank'),
    ('INV-2606', 'PRJ-005', 'Heritage Hospitality', 1500000, '2026-05-25', '2026-06-25', 'Sent',    'Bank'),
]

EXPENSES = [
    ('PRJ-001', 'Material',  'Italian marble shipment',          1900000, '2026-05-04', 'Approved'),
    ('PRJ-001', 'Labor',     'Subcontractor — installation',      480000, '2026-05-08', 'Approved'),
    ('PRJ-002', 'Material',  'Oak flooring — initial lot',        720000, '2026-05-12', 'Pending'),
    ('PRJ-003', 'Design',    '3D rendering & revisions',          150000, '2026-05-15', 'Approved'),
    ('PRJ-004', 'Logistics', 'Equipment rental — week 3',          85000, '2026-05-18', 'Approved'),
    ('PRJ-001', 'Travel',    'Site visits & client meetings',      42000, '2026-05-22', 'Pending'),
]

SITE_REPORTS = [
    ('PRJ-001', TODAY, 'Morning',   'Mulugeta Tesfa', 'Sunny',  24, 3, 'Marble laying in master suite progressing on schedule.'),
    ('PRJ-002', TODAY, 'Afternoon', 'Mulugeta Tesfa', 'Cloudy', 12, 2, 'Subcontractor finished plastering living room walls.'),
    ('PRJ-005', TODAY, 'Weekly',    'Mulugeta Tesfa', 'Mixed',  18, 4, 'Heritage moulding restoration — phase 2 at 92% complete.'),
]

LEADS = [
    ('Kuriftu Resort — Spa Wing',  'Mr. Bereket',  '+251 91 555 0101', 'b@kuriftu.et',   'Referral',  'Quotation',  9800000, 'Bethlehem Tesh.', '2026-04-12'),
    ('Addis Ababa Towers — L21',   'Ms. Sara',     '+251 91 555 0102', 's@aattowers.et', 'Website',   'Negotiation',14500000,'Yonas Alemu',     '2026-04-22'),
    ('Private Residence — Entoto', 'Eng. Dawit',   '+251 91 555 0103', 'd@private.et',   'Walk-in',   'Site Visit', 4200000, 'Kalkidan Arega',  '2026-05-05'),
    ('Marriott Executive Lounge',  'Ms. Helen',    '+251 91 555 0104', 'h@marriott.et',  'LinkedIn',  'New',        3200000, 'Bethlehem Tesh.', '2026-05-20'),
    ('Embassy Canteen Refit',      'Mr. John',     '+251 91 555 0105', 'j@emb.et',       'Referral',  'Won',        1850000, 'Yonas Alemu',     '2026-03-18'),
]

LEAVE = [
    ('Hailemariam A.',  'Annual', '2026-06-01', '2026-06-15', 14, 'Family trip',     'Approved'),
    ('Asfaw Kebede',    'Sick',   '2026-06-02', '2026-06-04',  3, 'Medical checkup', 'Pending'),
    ('Selamawit Asfaw', 'Annual', '2026-06-20', '2026-06-30', 10, 'Vacation',        'Pending'),
]

PR = [
    ('PR-2026-014', 'PRJ-001', 'Italian marble — 80m² lot',     'Carrara Addis',       80, 'm²',  18000, 1440000, 'PO Issued', 'Tariku Worku', '2026-05-12'),
    ('PR-2026-015', 'PRJ-002', 'Solid oak parquet',              'Euro Floors',         60, 'm²',   9200,  552000, 'Approved',  'Tariku Worku', '2026-05-14'),
    ('PR-2026-016', 'PRJ-003', 'Smart glass partition',          'Glass Tech Ethiopia',  2, 'pcs',760000, 1520000, 'Pending',   'Tariku Worku', '2026-05-18'),
]

TENDERS = [
    ('TND-2601', 'UNECA Hall — VIP Lounge',          'UNECA',         '2026-05-01', '2026-06-30', 18500000, 'In Prep'),
    ('TND-2602', 'Ethio-Telecom HQ — Floor 12',       'Ethio Telecom', '2026-05-08', '2026-07-15', 12300000, 'Submitted'),
    ('TND-2603', 'Commercial Bank — Branch Refurb',   'CBE',           '2026-04-20', '2026-06-10',  6400000, 'Won'),
]

DOCS = [
    ('Aster — Master Design Pack v3.pdf',  'PRJ-001', 'Design',   '24.8 MB', 'Kalkidan Arega', '2026-05-02'),
    ('Hillside — BOQ Final.xlsx',           'PRJ-002', 'BOQ',      '420 KB',  'Abel Girma',     '2026-05-05'),
    ('Skyline — Contract Signed.pdf',       'PRJ-003', 'Contract', '2.1 MB',  'Hanna Bekele',   '2026-05-08'),
    ('Embassy — Site Photos Week 18.zip',   'PRJ-004', 'Site',     '180 MB',  'Mulugeta Tesfa', '2026-05-20'),
    ('Heritage — Heritage Approval.pdf',    'PRJ-005', 'Approval', '1.2 MB',  'Hanna Bekele',   '2026-05-22'),
]

NOTES = [
    ('leave',       'Asfaw Kebede requested 3 days sick leave',         '2 hours ago',  0),
    ('invoice',     'INV-2602 was sent to Aster Resorts',                '5 hours ago',  0),
    ('project',     'PRJ-005 reached 92% completion',                   'Yesterday',    1),
    ('procurement', 'PR-2026-014 PO issued to Carrara Addis',           'Yesterday',    1),
    ('lead',        'New lead from Marriott (Lounge) — ETB 3.2M',       '2 days ago',   1),
]

# =============================================================================
# SEED ROUTINE
# =============================================================================
def seed():
    print("Starting MISESO database seed...")
    with get_db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("SET FOREIGN_KEY_CHECKS = 0;")

            # Truncate all 14 tables (idempotent reseed)
            for t in [
                'notifications', 'documents', 'tenders', 'purchase_requests',
                'leave_requests', 'attendance', 'expenses', 'invoices',
                'site_reports', 'boq_items', 'projects', 'leads',
                'employees', 'users'
            ]:
                cur.execute(f"TRUNCATE TABLE {t};")

            # USERS
            cur.executemany("""
                INSERT INTO users (id, name, email, password_hash, role, disabled)
                VALUES (%s, %s, %s, %s, %s, 0)
            """, [(uid, n, e, DEMO_HASH, r) for uid, n, e, r in USERS])

            # EMPLOYEES
            cur.executemany("""
                INSERT INTO employees (id, name, role, dept, phone, email, join_date, salary, status)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, [(new_id(), n, r, d, p, e, j, s, st) for n, r, d, p, e, j, s, st in EMPLOYEES])

            # PROJECTS
            cur.executemany("""
                INSERT INTO projects (id, name, client, manager, site, start_date, deadline_date,
                                      progress, budget, spent, status, priority, type)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, PROJECTS)

            # BOQ
            cur.executemany("""
                INSERT INTO boq_items (id, project_id, code, description, unit, qty, rate, status)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """, [(new_id(), p, c, d, u, q, r, s) for p, c, d, u, q, r, s in BOQ])

            # INVOICES
            cur.executemany("""
                INSERT INTO invoices (id, project_id, client, amount, date, due_date, status, method)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """, INVOICES)

            # EXPENSES
            cur.executemany("""
                INSERT INTO expenses (id, project_id, category, description, amount, date, status)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
            """, [(new_id(), p, c, d, a, dt, s) for p, c, d, a, dt, s in EXPENSES])

            # SITE REPORTS
            cur.executemany("""
                INSERT INTO site_reports (id, project_id, date, type, supervisor, weather, workers, progress, notes)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, [(new_id(), p, d, t, sup, w, wk, pg, n) for p, d, t, sup, w, wk, pg, n in SITE_REPORTS])

            # LEADS
            cur.executemany("""
                INSERT INTO leads (id, name, contact, phone, email, source, stage, value, owner, date)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, [(new_id(), n, c, p, e, s, st, v, o, d) for n, c, p, e, s, st, v, o, d in LEADS])

            # LEAVE
            cur.executemany("""
                INSERT INTO leave_requests (id, emp_name, type, date_from, date_to, days, reason, status)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """, [(new_id(), e, t, f, t_, d, r, s) for e, t, f, t_, d, r, s in LEAVE])

            # PURCHASE REQUESTS
            cur.executemany("""
                INSERT INTO purchase_requests
                    (id, project_id, item, supplier, qty, unit, rate, amount, status, requester, date)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, PR)

            # TENDERS
            cur.executemany("""
                INSERT INTO tenders (id, title, client, issue_date, deadline_date, value, status)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
            """, TENDERS)

            # DOCUMENTS
            cur.executemany("""
                INSERT INTO documents (id, name, project_id, category, size, uploaded_by, date)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
            """, [(new_id(), n, p, c, s, u, d) for n, p, c, s, u, d in DOCS])

            # NOTIFICATIONS
            cur.executemany("""
                INSERT INTO notifications (id, type, text, time, is_read)
                VALUES (%s, %s, %s, %s, %s)
            """, [(new_id(), t, x, ti, r) for t, x, ti, r in NOTES])

            # ATTENDANCE (last 7 days for first 12 employees)
            cur.execute("SELECT id, name, dept FROM employees ORDER BY join_date LIMIT 12")
            first_emps = cur.fetchall()
            in_times  = ['08:02','08:15','08:30','07:55','09:10','08:45','08:00','08:25','08:12','08:50','08:33','08:08']
            out_times = ['17:30','18:00','17:45','17:30','18:15','17:50','17:30','18:00','17:30','17:30','17:45','17:00']
            statuses  = ['Present','Present','Late','Present','Present','Present','Present','Present','Late','Present','Present','Present']
            for d in range(7):
                day = (datetime.date.today() - datetime.timedelta(days=d)).isoformat()
                for i, (eid, ename, edept) in enumerate(first_emps):
                    cur.execute("""
                        INSERT INTO attendance (id, emp_id, name, dept, date, time_in, time_out, status)
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                    """, (new_id(), eid, ename, edept, day, in_times[i % 12], out_times[i % 12], statuses[i % 12]))

            cur.execute("SET FOREIGN_KEY_CHECKS = 1;")
            print("All 14 tables seeded successfully.")

if __name__ == "__main__":
    seed()
