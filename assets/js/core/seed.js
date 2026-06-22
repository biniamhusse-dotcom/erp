/* ============================================================
   MISESO  —  SEED DATA
   Loaded once on first run.  Demo users for every role, plus
   sample projects, employees, BOQs, leads, etc.
   ============================================================ */
const Seed = (function () {
    const SEED_FLAG = 'miseso.v1.seeded';

    function run(force = false) {
        if (!force && Storage.get(SEED_FLAG, false)) return;

        // ---------- USERS (one per role) ----------
        const users = [
            { id: 'u-ceo',         name: 'Samuel Hussen',      role: 'ceo',          email: 'ceo@miseso.et',         password: 'demo1234', disabled: false },
            { id: 'u-gm',          name: 'Henok Tadesse',       role: 'g_manager',    email: 'gm@miseso.et',          password: 'demo1234', disabled: false },
            { id: 'u-om',          name: 'Bethel Tesfaye',      role: 'o_manager',    email: 'om@miseso.et',          password: 'demo1234', disabled: false },
            { id: 'u-pm',          name: 'Yonas Alemu',         role: 'p_manager',    email: 'pm@miseso.et',          password: 'demo1234', disabled: false },
            { id: 'u-ea',          name: 'Hanna Bekele',        role: 'ex_assistant', email: 'ea@miseso.et',          password: 'demo1234', disabled: false },
            { id: 'u-hr',          name: 'Meron Solomon',       role: 'hr',           email: 'hr@miseso.et',          password: 'demo1234', disabled: false },
            { id: 'u-fin',         name: 'Dawit Mengistu',      role: 'finance',      email: 'finance@miseso.et',     password: 'demo1234', disabled: false },
            { id: 'u-boq',         name: 'Abel Girma',          role: 'boq',          email: 'boq@miseso.et',         password: 'demo1234', disabled: false },
            { id: 'u-meas',        name: 'Tsion Haile',         role: 'measurement',  email: 'measurement@miseso.et', password: 'demo1234', disabled: false },
            { id: 'u-des',         name: 'Kalkidan Arega',      role: 'designer',     email: 'design@miseso.et',      password: 'demo1234', disabled: false },
            { id: 'u-proc',        name: 'Tariku Worku',        role: 'procurement',  email: 'procurement@miseso.et', password: 'demo1234', disabled: false },
            { id: 'u-pur',         name: 'Selamawit Asfaw',     role: 'purchaser',    email: 'purchaser@miseso.et',   password: 'demo1234', disabled: false },
            { id: 'u-tnd',         name: 'Yared Bekele',        role: 'tender',       email: 'tender@miseso.et',      password: 'demo1234', disabled: false },
            { id: 'u-ss',          name: 'Mulugeta Tesfa',      role: 'site_super',   email: 'site@miseso.et',        password: 'demo1234', disabled: false },
            { id: 'u-sc',          name: 'Robel Fekadu',        role: 'site_coord',   email: 'sitecoord@miseso.et',   password: 'demo1234', disabled: false },
            { id: 'u-drv',         name: 'Asfaw Kebede',        role: 'driver',       email: 'driver@miseso.et',      password: 'demo1234', disabled: false },
            { id: 'u-rec',         name: 'Eden Tesfaye',        role: 'reception',    email: 'reception@miseso.et',   password: 'demo1234', disabled: false },
            { id: 'u-it',          name: 'Nahom Tesfaye',       role: 'it_admin',     email: 'it@miseso.et',          password: 'demo1234', disabled: false },
            { id: 'u-mkt',         name: 'Bethlehem Teshome',   role: 'marketer',     email: 'marketing@miseso.et',   password: 'demo1234', disabled: false },
            { id: 'u-cli',         name: 'Aster Resorts Group', role: 'client',       email: 'client@asterresorts.et',password: 'demo1234', disabled: false },
        ];
        Storage.set('users', users);

        // ---------- EMPLOYEES ----------
        const employees = [
            { id: Utils.uuid(), name: 'Samuel Hussen',  role: 'ceo',          dept: 'Executive',     phone: '+251 91 100 0001', email: 'ceo@miseso.et',     joinDate: '2018-04-12', salary: 95000, status: 'Active' },
            { id: Utils.uuid(), name: 'Henok Tadesse',  role: 'g_manager',    dept: 'Executive',     phone: '+251 91 100 0002', email: 'gm@miseso.et',      joinDate: '2019-01-10', salary: 72000, status: 'Active' },
            { id: Utils.uuid(), name: 'Bethel Tesfaye', role: 'o_manager',    dept: 'Operations',    phone: '+251 91 100 0003', email: 'om@miseso.et',      joinDate: '2019-06-22', salary: 60000, status: 'Active' },
            { id: Utils.uuid(), name: 'Yonas Alemu',    role: 'p_manager',    dept: 'Project',       phone: '+251 91 100 0004', email: 'pm@miseso.et',      joinDate: '2020-03-15', salary: 55000, status: 'Active' },
            { id: Utils.uuid(), name: 'Hanna Bekele',   role: 'ex_assistant', dept: 'Executive',     phone: '+251 91 100 0005', email: 'ea@miseso.et',      joinDate: '2021-02-01', salary: 28000, status: 'Active' },
            { id: Utils.uuid(), name: 'Meron Solomon',  role: 'hr',           dept: 'HR',            phone: '+251 91 100 0006', email: 'hr@miseso.et',      joinDate: '2020-09-09', salary: 32000, status: 'Active' },
            { id: Utils.uuid(), name: 'Dawit Mengistu', role: 'finance',      dept: 'Finance',       phone: '+251 91 100 0007', email: 'finance@miseso.et', joinDate: '2019-11-25', salary: 48000, status: 'Active' },
            { id: Utils.uuid(), name: 'Abel Girma',     role: 'boq',          dept: 'BOQ',           phone: '+251 91 100 0008', email: 'boq@miseso.et',     joinDate: '2021-05-10', salary: 38000, status: 'Active' },
            { id: Utils.uuid(), name: 'Tsion Haile',    role: 'measurement',  dept: 'BOQ',           phone: '+251 91 100 0009', email: 'meas@miseso.et',    joinDate: '2022-01-15', salary: 32000, status: 'Active' },
            { id: Utils.uuid(), name: 'Kalkidan Arega', role: 'designer',     dept: 'Design',        phone: '+251 91 100 0010', email: 'design@miseso.et',  joinDate: '2020-08-04', salary: 45000, status: 'Active' },
            { id: Utils.uuid(), name: 'Tariku Worku',   role: 'procurement',  dept: 'Procurement',   phone: '+251 91 100 0011', email: 'proc@miseso.et',    joinDate: '2020-04-19', salary: 36000, status: 'Active' },
            { id: Utils.uuid(), name: 'Selamawit Asfaw',role: 'purchaser',    dept: 'Procurement',   phone: '+251 91 100 0012', email: 'pur@miseso.et',     joinDate: '2021-09-30', salary: 26000, status: 'Active' },
            { id: Utils.uuid(), name: 'Yared Bekele',   role: 'tender',       dept: 'Tender',        phone: '+251 91 100 0013', email: 'tender@miseso.et',  joinDate: '2021-07-12', salary: 38000, status: 'Active' },
            { id: Utils.uuid(), name: 'Mulugeta Tesfa', role: 'site_super',   dept: 'Site',          phone: '+251 91 100 0014', email: 'site@miseso.et',    joinDate: '2020-11-08', salary: 30000, status: 'Active' },
            { id: Utils.uuid(), name: 'Robel Fekadu',   role: 'site_coord',   dept: 'Site',          phone: '+251 91 100 0015', email: 'sc@miseso.et',      joinDate: '2022-03-20', salary: 26000, status: 'Active' },
            { id: Utils.uuid(), name: 'Asfaw Kebede',   role: 'driver',       dept: 'Logistics',     phone: '+251 91 100 0016', email: 'driver@miseso.et',  joinDate: '2019-08-15', salary: 18000, status: 'Active' },
            { id: Utils.uuid(), name: 'Eden Tesfaye',   role: 'reception',    dept: 'Admin',         phone: '+251 91 100 0017', email: 'rec@miseso.et',     joinDate: '2022-06-01', salary: 16000, status: 'Active' },
            { id: Utils.uuid(), name: 'Nahom Tesfaye',  role: 'it_admin',     dept: 'Admin',         phone: '+251 91 100 0018', email: 'it@miseso.et',      joinDate: '2021-04-22', salary: 34000, status: 'Active' },
            { id: Utils.uuid(), name: 'Bethlehem Tesh.',role: 'marketer',     dept: 'Marketing',     phone: '+251 91 100 0019', email: 'mkt@miseso.et',     joinDate: '2022-10-10', salary: 28000, status: 'Active' },
            { id: Utils.uuid(), name: 'Hailemariam A.', role: 'site_super',   dept: 'Site',          phone: '+251 91 100 0020', email: 'haile@miseso.et',   joinDate: '2020-02-14', salary: 30000, status: 'On Leave' },
        ];
        Storage.set('employees', employees);

        // ---------- PROJECTS ----------
        const projects = [
            { id: 'PRJ-001', name: 'Aster Resort — Presidential Suite',  client: 'Aster Resorts Group',  manager: 'Yonas Alemu',   site: 'Bole',       startDate: '2025-09-01', deadlineDate: '2026-08-30', progress: 62, budget: 12500000, spent: 7400000, status: 'In Progress', priority: 'High',   type: 'Hospitality' },
            { id: 'PRJ-002', name: 'Hillside Villa — Full Interior',      client: 'Mr. Solomon Tadesse',  manager: 'Yonas Alemu',   site: 'CMC',        startDate: '2025-11-15', deadlineDate: '2026-09-30', progress: 35, budget: 6800000,  spent: 2100000, status: 'In Progress', priority: 'Medium', type: 'Residential' },
            { id: 'PRJ-003', name: 'Skyline Tower — Penthouse',           client: 'Ahadu Real Estate',    manager: 'Yonas Alemu',   site: 'Sarbet',     startDate: '2026-01-10', deadlineDate: '2026-12-15', progress: 18, budget: 14200000, spent: 1900000, status: 'In Progress', priority: 'High',   type: 'Residential' },
            { id: 'PRJ-004', name: 'Embassy Lounge — Refurbishment',      client: 'Embassy of Norway',    manager: 'Yonas Alemu',   site: 'Old Airport',startDate: '2026-03-01', deadlineDate: '2026-07-31', progress: 80, budget: 4200000,  spent: 3100000, status: 'In Progress', priority: 'Medium', type: 'Commercial' },
            { id: 'PRJ-005', name: 'Heritage Boutique Hotel — Phase 2',   client: 'Heritage Hospitality',manager: 'Yonas Alemu',   site: 'Piassa',     startDate: '2025-06-01', deadlineDate: '2026-05-30', progress: 92, budget: 9800000,  spent: 9000000, status: 'Nearly Done',priority: 'High',   type: 'Hospitality' },
            { id: 'PRJ-006', name: 'Sarbet Office — Fit-out',              client: 'Kaizen Tech',          manager: 'Yonas Alemu',   site: 'Sarbet',     startDate: '2026-05-15', deadlineDate: '2026-09-30', progress: 8,  budget: 3200000,  spent: 250000,  status: 'Planning',   priority: 'Low',    type: 'Commercial' },
        ];
        Storage.set('projects', projects);

        // ---------- BOQ ITEMS ----------
        const boq = [
            { id: Utils.uuid(), project: 'PRJ-001', code: 'A-101', desc: 'Italian marble flooring — Presidential Suite', unit: 'm²', qty: 320, rate: 18500, total: 5920000, status: 'Approved' },
            { id: Utils.uuid(), project: 'PRJ-001', code: 'A-102', desc: 'Custom walnut wall paneling',                    unit: 'm²', qty: 180, rate: 12000, total: 2160000, status: 'Approved' },
            { id: Utils.uuid(), project: 'PRJ-001', code: 'A-103', desc: 'Brass-inlay ceiling detail',                     unit: 'pcs', qty:  12, rate: 95000, total: 1140000, status: 'Pending' },
            { id: Utils.uuid(), project: 'PRJ-002', code: 'B-201', desc: 'Solid oak herringbone parquet',                  unit: 'm²', qty: 250, rate:  9200, total: 2300000, status: 'Approved' },
            { id: Utils.uuid(), project: 'PRJ-002', code: 'B-202', desc: 'Bathroom mosaic — handmade',                     unit: 'm²', qty:  64, rate: 14500, total:  928000, status: 'Pending' },
            { id: Utils.uuid(), project: 'PRJ-003', code: 'C-301', desc: 'Penthouse smart-glass partition',                unit: 'm²', qty:  48, rate: 32000, total: 1536000, status: 'Pending' },
            { id: Utils.uuid(), project: 'PRJ-003', code: 'C-302', desc: 'Designer chandelier (custom)',                   unit: 'pcs', qty:   3, rate:480000, total: 1440000, status: 'Approved' },
            { id: Utils.uuid(), project: 'PRJ-004', code: 'D-401', desc: 'Acoustic wall fabric — lounge',                  unit: 'm²', qty: 120, rate:  6500, total:  780000, status: 'Approved' },
            { id: Utils.uuid(), project: 'PRJ-005', code: 'E-501', desc: 'Heritage restoration — plaster moulding',         unit: 'lm', qty: 220, rate:  4500, total:  990000, status: 'Approved' },
        ];
        Storage.set('boq', boq);

        // ---------- FINANCE / INVOICES / EXPENSES ----------
        const invoices = [
            { id: 'INV-2601', project: 'PRJ-001', client: 'Aster Resorts Group',  amount: 2500000, date: '2026-04-12', dueDate: '2026-05-12', status: 'Paid',    method: 'Bank' },
            { id: 'INV-2602', project: 'PRJ-001', client: 'Aster Resorts Group',  amount: 2500000, date: '2026-05-12', dueDate: '2026-06-12', status: 'Sent',    method: 'Bank' },
            { id: 'INV-2603', project: 'PRJ-002', client: 'Mr. Solomon Tadesse',  amount: 1200000, date: '2026-04-22', dueDate: '2026-05-22', status: 'Overdue', method: 'Cheque' },
            { id: 'INV-2604', project: 'PRJ-003', client: 'Ahadu Real Estate',    amount:  900000, date: '2026-05-10', dueDate: '2026-06-10', status: 'Draft',   method: 'Bank' },
            { id: 'INV-2605', project: 'PRJ-004', client: 'Embassy of Norway',    amount: 1800000, date: '2026-05-18', dueDate: '2026-06-18', status: 'Paid',    method: 'Bank' },
            { id: 'INV-2606', project: 'PRJ-005', client: 'Heritage Hospitality', amount: 1500000, date: '2026-05-25', dueDate: '2026-06-25', status: 'Sent',    method: 'Bank' },
        ];
        Storage.set('invoices', invoices);

        const expenses = [
            { id: Utils.uuid(), project: 'PRJ-001', category: 'Material',  desc: 'Italian marble shipment',          amount: 1900000, date: '2026-05-04', status: 'Approved' },
            { id: Utils.uuid(), project: 'PRJ-001', category: 'Labor',     desc: 'Subcontractor — installation',     amount:  480000, date: '2026-05-08', status: 'Approved' },
            { id: Utils.uuid(), project: 'PRJ-002', category: 'Material',  desc: 'Oak flooring — initial lot',       amount:  720000, date: '2026-05-12', status: 'Pending'  },
            { id: Utils.uuid(), project: 'PRJ-003', category: 'Design',    desc: '3D rendering & revisions',         amount:  150000, date: '2026-05-15', status: 'Approved' },
            { id: Utils.uuid(), project: 'PRJ-004', category: 'Logistics', desc: 'Equipment rental — week 3',        amount:   85000, date: '2026-05-18', status: 'Approved' },
            { id: Utils.uuid(), project: 'PRJ-001', category: 'Travel',    desc: 'Site visits & client meetings',    amount:   42000, date: '2026-05-22', status: 'Pending'  },
        ];
        Storage.set('expenses', expenses);

        // ---------- SITE / DAILY REPORTS ----------
        const siteReports = [
            { id: Utils.uuid(), project: 'PRJ-001', date: Utils.dateOnlyIso(), type: 'Morning', supervisor: 'Mulugeta Tesfa', weather: 'Sunny', workers: 24, progress: 3, notes: 'Marble laying in master suite progressing on schedule.' },
            { id: Utils.uuid(), project: 'PRJ-002', date: Utils.dateOnlyIso(), type: 'Afternoon', supervisor: 'Mulugeta Tesfa', weather: 'Cloudy', workers: 12, progress: 2, notes: 'Subcontractor finished plastering living room walls.' },
            { id: Utils.uuid(), project: 'PRJ-005', date: Utils.dateOnlyIso(), type: 'Weekly',   supervisor: 'Mulugeta Tesfa', weather: 'Mixed', workers: 18, progress: 4, notes: 'Heritage moulding restoration — phase 2 at 92% complete.' },
        ];
        Storage.set('site_reports', siteReports);

        // ---------- LEADS / CRM ----------
        const leads = [
            { id: Utils.uuid(), name: 'Kuriftu Resort — Spa Wing',     contact: 'Mr. Bereket',  phone: '+251 91 555 0101', email: 'b@kuriftu.et',      source: 'Referral',    stage: 'Quotation',  value: 9800000, owner: 'Bethlehem Tesh.', date: '2026-04-12' },
            { id: Utils.uuid(), name: 'Addis Ababa Towers — L21',      contact: 'Ms. Sara',     phone: '+251 91 555 0102', email: 's@aattowers.et',    source: 'Website',     stage: 'Negotiation', value: 14500000, owner: 'Yonas Alemu',  date: '2026-04-22' },
            { id: Utils.uuid(), name: 'Private Residence — Entoto',    contact: 'Eng. Dawit',   phone: '+251 91 555 0103', email: 'd@private.et',      source: 'Walk-in',     stage: 'Site Visit',  value: 4200000,  owner: 'Kalkidan Arega', date: '2026-05-05' },
            { id: Utils.uuid(), name: 'Marriott Executive Lounge',     contact: 'Ms. Helen',    phone: '+251 91 555 0104', email: 'h@marriott.et',     source: 'LinkedIn',    stage: 'New',         value: 3200000,  owner: 'Bethlehem Tesh.', date: '2026-05-20' },
            { id: Utils.uuid(), name: 'Embassy Canteen Refit',         contact: 'Mr. John',     phone: '+251 91 555 0105', email: 'j@emb.et',          source: 'Referral',    stage: 'Won',         value: 1850000,  owner: 'Yonas Alemu',  date: '2026-03-18' },
        ];
        Storage.set('leads', leads);

        // ---------- ATTENDANCE ----------
        const attendance = [];
        const today = new Date();
        for (let d = 0; d < 7; d++) {
            const day = new Date(today); day.setDate(today.getDate() - d);
            const iso = day.toISOString().slice(0,10);
            employees.slice(0, 12).forEach((e, i) => {
                attendance.push({
                    id: Utils.uuid(),
                    empId: e.id, name: e.name, dept: e.dept,
                    date: iso,
                    in:  ['08:02','08:15','08:30','07:55','09:10','08:45','08:00','08:25','08:12','08:50','08:33','08:08'][i % 12],
                    out: ['17:30','18:00','17:45','17:30','18:15','17:50','17:30','18:00','17:30','17:30','17:45','17:00'][i % 12],
                    status: ['Present','Present','Late','Present','Present','Present','Present','Present','Late','Present','Present','Present'][i % 12],
                });
            });
        }
        Storage.set('attendance', attendance);

        // ---------- LEAVE ----------
        const leave = [
            { id: Utils.uuid(), emp: 'Hailemariam A.', type: 'Annual',  from: '2026-06-01', to: '2026-06-15', days: 14, reason: 'Family trip',     status: 'Approved' },
            { id: Utils.uuid(), emp: 'Asfaw Kebede',   type: 'Sick',    from: '2026-06-02', to: '2026-06-04', days:  3, reason: 'Medical checkup', status: 'Pending'  },
            { id: Utils.uuid(), emp: 'Selamawit Asfaw',type: 'Annual',  from: '2026-06-20', to: '2026-06-30', days: 10, reason: 'Vacation',        status: 'Pending'  },
        ];
        Storage.set('leave', leave);

        // ---------- PROCUREMENT ----------
        const pr = [
            { id: 'PR-2026-014', project: 'PRJ-001', item: 'Italian marble — 80m² lot', supplier: 'Carrara Addis',   qty: 80, unit: 'm²',  rate: 18000, amount: 1440000, status: 'PO Issued',  requester: 'Tariku Worku', date: '2026-05-12' },
            { id: 'PR-2026-015', project: 'PRJ-002', item: 'Solid oak parquet',         supplier: 'Euro Floors',     qty: 60, unit: 'm²',  rate:  9200, amount:  552000, status: 'Approved',   requester: 'Tariku Worku', date: '2026-05-14' },
            { id: 'PR-2026-016', project: 'PRJ-003', item: 'Smart glass partition',     supplier: 'Glass Tech Ethiopia', qty:  2, unit: 'pcs', rate:760000, amount: 1520000, status: 'Pending',    requester: 'Tariku Worku', date: '2026-05-18' },
        ];
        Storage.set('purchase_requests', pr);

        // ---------- TENDERS ----------
        const tenders = [
            { id: 'TND-2601', title: 'UNECA Hall — VIP Lounge',   client: 'UNECA',           issueDate: '2026-05-01', deadlineDate: '2026-06-30', value: 18500000, status: 'In Prep' },
            { id: 'TND-2602', title: 'Ethio-Telecom HQ — Floor 12', client: 'Ethio Telecom', issueDate: '2026-05-08', deadlineDate: '2026-07-15', value: 12300000, status: 'Submitted' },
            { id: 'TND-2603', title: 'Commercial Bank — Branch Refurb', client: 'CBE',       issueDate: '2026-04-20', deadlineDate: '2026-06-10', value:  6400000, status: 'Won' },
        ];
        Storage.set('tenders', tenders);

        // ---------- DOCUMENTS ----------
        const documents = [
            { id: Utils.uuid(), name: 'Aster — Master Design Pack v3.pdf', project: 'PRJ-001', category: 'Design',     size: '24.8 MB', uploadedBy: 'Kalkidan Arega', date: '2026-05-02' },
            { id: Utils.uuid(), name: 'Hillside — BOQ Final.xlsx',          project: 'PRJ-002', category: 'BOQ',        size: '420 KB',  uploadedBy: 'Abel Girma',     date: '2026-05-05' },
            { id: Utils.uuid(), name: 'Skyline — Contract Signed.pdf',      project: 'PRJ-003', category: 'Contract',   size: '2.1 MB',  uploadedBy: 'Hanna Bekele',   date: '2026-05-08' },
            { id: Utils.uuid(), name: 'Embassy — Site Photos Week 18.zip',  project: 'PRJ-004', category: 'Site',       size: '180 MB',  uploadedBy: 'Mulugeta Tesfa', date: '2026-05-20' },
            { id: Utils.uuid(), name: 'Heritage — Heritage Approval.pdf',   project: 'PRJ-005', category: 'Approval',   size: '1.2 MB',  uploadedBy: 'Hanna Bekele',   date: '2026-05-22' },
        ];
        Storage.set('documents', documents);

        // ---------- NOTIFICATIONS ----------
        const notifications = [
            { id: Utils.uuid(), type: 'leave',     text: 'Asfaw Kebede requested 3 days sick leave',         time: '2 hours ago',  read: false },
            { id: Utils.uuid(), type: 'invoice',   text: 'INV-2602 was sent to Aster Resorts',                time: '5 hours ago',  read: false },
            { id: Utils.uuid(), type: 'project',   text: 'PRJ-005 reached 92% completion',                   time: 'Yesterday',    read: true  },
            { id: Utils.uuid(), type: 'procurement',text: 'PR-2026-014 PO issued to Carrara Addis',          time: 'Yesterday',    read: true  },
            { id: Utils.uuid(), type: 'lead',      text: 'New lead from Marriott (Lounge) — ETB 3.2M',       time: '2 days ago',   read: true  },
        ];
        Storage.set('notifications', notifications);

        Storage.set(SEED_FLAG, true);
        console.log('MISESO seed data installed.');
    }

    return { run };
})();