/* ============================================================
   MISESO  —  UTILS  (formatting, dom, toasts, modals, queries)
   ============================================================ */
const Utils = (function () {

    /* ----------  FORMAT  ---------- */
    const ETB = new Intl.NumberFormat('en-ET', { style: 'currency', currency: 'ETB', maximumFractionDigits: 0 });
    const NUM = new Intl.NumberFormat('en-US');
    const DT  = new Intl.DateTimeFormat('en-GB', { year: 'numeric', month: 'short', day: '2-digit' });
    const DT_FULL = new Intl.DateTimeFormat('en-GB', { year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' });

    function money(n) { return n == null || isNaN(n) ? '—' : ETB.format(n); }
    function num(n)   { return n == null || isNaN(n) ? '—' : NUM.format(n); }
    function date(d)  { if (!d) return '—'; const x = new Date(d); return isNaN(x) ? d : DT.format(x); }
    function datetime(d) { if (!d) return '—'; const x = new Date(d); return isNaN(x) ? d : DT_FULL.format(x); }
    function dateTimeIso() {
        const d = new Date();
        return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0')
             + ' ' + String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0') + ':' + String(d.getSeconds()).padStart(2,'0');
    }
    function dateOnlyIso(d = new Date()) {
        return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
    }
    /**
     * Read the ISO Gregorian value from an EtGrDatePicker-bound input.
     * The visible input shows "ET 2018/09/28" for users, but the picker
     * stores the Gregorian equivalent in data-iso (and as a hidden sibling).
     * Always read the ISO value before sending to the API — MySQL DATE columns
     * will reject "ET ..." strings.
     *
     *   <input id="np-start" class="et-gr-datepicker" />
     *   Utils.etDate('#np-start')   // -> "2026-06-05"
     *   Utils.etDate(inputEl)       // -> "2026-06-05"
     */
    function etDate(input) {
        if (!input) return '';
        if (typeof input === 'string') input = document.querySelector(input);
        if (!input) return '';
        if (input.dataset && input.dataset.iso) return input.dataset.iso;
        // Fallback: look for the hidden sibling created by the datepicker
        const sib = input.parentNode && input.parentNode.querySelector('.etgr-dp-iso');
        if (sib && sib.value) return sib.value;
        // Last resort: try to coerce the visible value to a date
        const v = (input.value || '').replace(/^ET\s+/i, '').replace(/\//g, '-');
        if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
        return input.value || '';
    }
    function uuid() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
            const r = Math.random()*16|0, v = c === 'x' ? r : (r&0x3|0x8);
            return r.toString(16);
        });
    }

    /* ----------  EXPORT  ---------- */
    /**
     * Export one or more sheets to a styled .xlsx file.
     *
     *   await Utils.exportXlsx('boq.xlsx', {
     *     'Bill of Quantities': [
     *       ['Code', 'Description', 'Qty', 'Rate (ETB)', 'Total (ETB)'],  // header
     *       ['A-101', 'Italian marble', 84.2, 1200, 101040],
     *       ...
     *     ]
     *   }, {
     *     title:    'Bill of Quantities',
     *     subtitle: 'MISESO Luxury ERP — June 2026',
     *     author:   'Samuel Hussen (CEO)',
     *     company:  'MISESO',
     *     // Map header text -> { type, decimals, currency, format, align, fill }
     *     columns: {
     *       'Qty':        { type: 'number',    decimals: 2 },
     *       'Rate (ETB)': { type: 'currency',  currency: 'ETB' },
     *       'Total (ETB)':{ type: 'currency',  currency: 'ETB', sum: true },
     *     },
     *     zebra: true,
     *     freezeHeader: true,
     *   });
     *
     * Loads xlsx-js-style (SheetJS with style support) from CDN on first call.
     */
    let _xlsxLoader = null;
    function exportXlsx(filename, sheets, options = {}) {
        return new Promise((resolve, reject) => {
            const writeOut = () => {
                try {
                    const wb = XLSX.utils.book_new();
                    wb.Props = {
                        Title:    options.title    || filename,
                        Subject:  options.subtitle || '',
                        Author:   options.author   || '',
                        Company:  options.company  || 'MISESO',
                        CreatedDate: new Date(),
                    };
                    Object.entries(sheets).forEach(([name, rows]) => {
                        const sheet = buildStyledSheet(name, rows, options);
                        XLSX.utils.book_append_sheet(wb, sheet.ws, String(name).slice(0, 31));
                    });
                    XLSX.writeFile(wb, filename, { bookType: 'xlsx', cellStyles: true });
                    resolve();
                } catch (e) { reject(e); }
            };
            if (typeof XLSX !== 'undefined') { writeOut(); return; }
            if (!_xlsxLoader) {
                _xlsxLoader = new Promise((res, rej) => {
                    const s = document.createElement('script');
                    s.src = 'https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js';
                    s.onload = res;
                    s.onerror = () => {
                        // Fallback: try the plain SheetJS CDN so the user at least gets the data.
                        const s2 = document.createElement('script');
                        s2.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
                        s2.onload = res;
                        s2.onerror = () => rej(new Error('Could not load SheetJS / xlsx-js-style from CDN.'));
                        document.head.appendChild(s2);
                    };
                    document.head.appendChild(s);
                });
            }
            _xlsxLoader.then(writeOut).catch(reject);
        });
    }

    /**
     * Build a styled worksheet from a header row + data rows.
     * Adds: title row, subtitle row, styled header, zebra rows, currency formats,
     * borders, frozen header pane, and a totals row.
     */
    function buildStyledSheet(name, rows, options) {
        const cols       = options.columns || {};        // { headerText: formatOpts }
        const title      = options.title    || name;
        const subtitle   = options.subtitle || '';
        const zebra      = options.zebra !== false;
        const freeze     = options.freezeHeader !== false;
        const brandGold  = 'C8A35A';                      // MISESO gold
        const brandInk   = '1A1A1A';
        const brandInkLt = '2E2E2E';
        const altRow     = 'FAF7F1';
        const borderGrey = 'D8D2C2';

        // ---- 1. Build a 2D array of cells with optional titles prepended ----
        const headerRow = (rows[0] || []).map(c => String(c == null ? '' : c));
        const dataRows  = rows.slice(1);
        const out = [];
        let headerOffset = 0;
        if (title) {
            out.push([title]);
            headerOffset++;
            if (subtitle) { out.push([subtitle]); headerOffset++; }
        }
        out.push(headerRow);
        dataRows.forEach(r => out.push(r));

        const ws = XLSX.utils.aoa_to_sheet(out);

        // ---- 2. Merge title/subtitle across all columns ----
        const lastCol = headerRow.length - 1;
        if (title && lastCol >= 0) {
            const a1 = XLSX.utils.encode_cell({ r: 0, c: 0 });
            const b1 = XLSX.utils.encode_cell({ r: 0, c: lastCol });
            if (subtitle) {
                ws['!merges'] = [
                    { s: { r: 0, c: 0 }, e: { r: 0, c: lastCol } },
                    { s: { r: 1, c: 0 }, e: { r: 1, c: lastCol } },
                ];
            } else {
                ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: lastCol } }];
            }
        }

        // ---- 3. Auto-size columns ----
        ws['!cols'] = headerRow.map((h, i) => {
            const head = h.length;
            const longest = dataRows.reduce((m, r) => {
                const v = r && r[i];
                const s = v == null ? '' : (typeof v === 'number'
                    ? (v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }))
                    : String(v));
                return Math.max(m, s.length);
            }, head);
            const w = Math.min(Math.max(longest + 2, 10), 38);
            return { wch: w };
        });

        // ---- 4. Apply cell styles ----
        const totalRowIdx = []; // rows that should have a sum in totals
        const totalCols = [];   // column indices with sum:true
        headerRow.forEach((h, ci) => {
            const fmt = cols[h];
            if (fmt && fmt.sum) totalCols.push({ ci, fmt });
        });

        const ref = ws['!ref'] || XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: out.length, c: lastCol } });
        const range = XLSX.utils.decode_range(ref);

        // Title row
        if (title) {
            const cell = ws[XLSX.utils.encode_cell({ r: 0, c: 0 })];
            if (cell) cell.s = titleStyle(brandGold);
        }
        // Subtitle row
        if (subtitle) {
            const cell = ws[XLSX.utils.encode_cell({ r: 1, c: 0 })];
            if (cell) cell.s = subtitleStyle();
        }
        // Header row
        for (let c = 0; c <= lastCol; c++) {
            const cell = ws[XLSX.utils.encode_cell({ r: headerOffset, c })];
            if (cell) cell.s = headerStyle(brandInk, brandGold);
        }
        // Data rows
        for (let r = headerOffset + 1; r <= range.e.r; r++) {
            for (let c = 0; c <= lastCol; c++) {
                const cell = ws[XLSX.utils.encode_cell({ r, c })];
                if (!cell) continue;
                const headerText = headerRow[c] || '';
                const fmt = cols[headerText] || {};
                cell.s = dataStyle({
                    zebra: zebra && ((r - headerOffset) % 2 === 0),
                    borderColor: borderGrey,
                    align: fmt.align || (typeof cell.v === 'number' ? 'right' : 'left'),
                });
                // Number / currency format
                if (fmt.type === 'currency') {
                    cell.z = `"${fmt.currency || 'ETB'}" #,##0.00`;
                    if (typeof cell.v === 'number') cell.t = 'n';
                } else if (fmt.type === 'number') {
                    cell.z = `#,##0.${'0'.repeat(fmt.decimals ?? 2)}`;
                } else if (fmt.type === 'percent') {
                    cell.z = `0.${'0'.repeat(fmt.decimals ?? 1)}%`;
                } else if (fmt.type === 'date') {
                    cell.z = fmt.format || 'yyyy-mm-dd';
                }
            }
        }
        // ---- 5. Totals row ----
        if (totalCols.length) {
            const totRow = range.e.r + 1;
            // Ensure the worksheet ref spans the new row
            ws['!ref'] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: totRow, c: lastCol } });
            // Label cell in column 0
            const labelCell = { t: 's', v: 'TOTAL', s: totalsLabelStyle(brandInk) };
            ws[XLSX.utils.encode_cell({ r: totRow, c: 0 })] = labelCell;
            // Compute and write sums
            totalCols.forEach(({ ci, fmt }) => {
                let sum = 0;
                for (let r = headerOffset + 1; r <= range.e.r; r++) {
                    const c = ws[XLSX.utils.encode_cell({ r, c: ci })];
                    if (c && typeof c.v === 'number') sum += c.v;
                }
                const vCell = { t: 'n', v: sum, s: totalsValueStyle(brandInkLt) };
                vCell.z = `"${fmt.currency || 'ETB'}" #,##0.00`;
                ws[XLSX.utils.encode_cell({ r: totRow, c: ci })] = vCell;
            });
        }
        // ---- 6. Freeze the header row (so the header stays visible when scrolling) ----
        if (freeze) {
            ws['!freeze'] = { xSplit: 0, ySplit: headerOffset + 1 };
            ws['!views'] = [{ state: 'frozen', ySplit: headerOffset + 1 }];
        }
        return { ws };
    }

    /* ----------  cell style builders  ---------- */
    function borderAll(color) {
        const b = { style: 'thin', color: { rgb: color } };
        return { top: b, bottom: b, left: b, right: b };
    }
    function titleStyle(gold) {
        return {
            font:      { name: 'Calibri', sz: 18, bold: true, color: { rgb: 'FFFFFF' } },
            fill:      { patternType: 'solid', fgColor: { rgb: gold } },
            alignment: { horizontal: 'left', vertical: 'center' },
            border:    borderAll(gold),
        };
    }
    function subtitleStyle() {
        return {
            font:      { name: 'Calibri', sz: 11, italic: true, color: { rgb: '6B6B6B' } },
            fill:      { patternType: 'solid', fgColor: { rgb: 'FAF7F1' } },
            alignment: { horizontal: 'left', vertical: 'center' },
        };
    }
    function headerStyle(ink, gold) {
        return {
            font:      { name: 'Calibri', sz: 11, bold: true, color: { rgb: 'FFFFFF' } },
            fill:      { patternType: 'solid', fgColor: { rgb: ink } },
            alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
            border:    borderAll(gold),
        };
    }
    function dataStyle({ zebra, borderColor, align }) {
        return {
            font:      { name: 'Calibri', sz: 10, color: { rgb: '1A1A1A' } },
            fill:      zebra ? { patternType: 'solid', fgColor: { rgb: 'FAF7F1' } } : undefined,
            alignment: { horizontal: align || 'left',   vertical: 'center', wrapText: true },
            border:    borderAll(borderColor),
        };
    }
    function totalsLabelStyle(ink) {
        return {
            font:      { name: 'Calibri', sz: 11, bold: true, color: { rgb: 'FFFFFF' } },
            fill:      { patternType: 'solid', fgColor: { rgb: ink } },
            alignment: { horizontal: 'left',  vertical: 'center' },
            border:    borderAll(ink),
        };
    }
    function totalsValueStyle(ink) {
        return {
            font:      { name: 'Calibri', sz: 11, bold: true, color: { rgb: 'FFFFFF' } },
            fill:      { patternType: 'solid', fgColor: { rgb: ink } },
            alignment: { horizontal: 'right', vertical: 'center' },
            border:    borderAll(ink),
            numFmt:    4, // #,##0.00
        };
    }
    /** Tiny CSV escape that handles quotes, commas, newlines. */
    function exportCsv(filename, rows) {
        const esc = v => {
            const s = v == null ? '' : String(v);
            return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
        };
        const body = rows.map(r => r.map(esc).join(',')).join('\n');
        const blob = new Blob([body], { type: 'text/csv;charset=utf-8;' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 0);
    }

    /* ----------  DOM HELPERS  ---------- */
    function el(tag, attrs = {}, ...children) {
        const node = document.createElement(tag);
        for (const [k, v] of Object.entries(attrs)) {
            if (k === 'class') node.className = v;
            else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
            else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
            else if (k === 'html') node.innerHTML = v;
            else if (v === false || v == null) continue;
            else if (v === true) node.setAttribute(k, '');
            else node.setAttribute(k, v);
        }
        for (const c of children.flat()) {
            if (c == null || c === false) continue;
            if (c.nodeType) {
                node.append(c);
            } else if (typeof c === 'string' && c.trim().startsWith('<')) {
                // Treat HTML strings (e.g. SVG markup from Icons.get()) as innerHTML
                const tpl = document.createElement('template');
                tpl.innerHTML = c.trim();
                node.appendChild(tpl.content);
            } else {
                node.appendChild(document.createTextNode(c == null ? '' : String(c)));
            }
        }
        return node;
    }
    function $(sel, root = document) { return root.querySelector(sel); }
    function $$(sel, root = document) { return [...root.querySelectorAll(sel)]; }
    function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
    function on(node, evt, sel, fn) {
        if (typeof sel === 'function') { node.addEventListener(evt, sel); return; }
        node.addEventListener(evt, e => { const t = e.target.closest(sel); if (t && node.contains(t)) fn(e, t); });
    }

    /* ----------  TOAST  ---------- */
    function ensureToastStack() {
        let s = $('.m-toast-stack');
        if (!s) { s = el('div', { class: 'm-toast-stack' }); document.body.appendChild(s); }
        return s;
    }
    function toast(msg, type = 'info', timeout = 3200) {
        const stack = ensureToastStack();
        const t = el('div', { class: `m-toast m-toast--${type}` }, msg);
        stack.appendChild(t);
        setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateX(20px)'; t.style.transition = '.25s'; setTimeout(() => t.remove(), 260); }, timeout);
    }

    /* ----------  MODAL  ---------- */
    function ensureModalBackdrop() {
        let b = $('.m-modal-backdrop');
        if (!b) {
            b = el('div', { class: 'm-modal-backdrop' });
            b.addEventListener('click', e => { if (e.target === b) closeModal(); });
            document.body.appendChild(b);
        }
        return b;
    }
    function openModal({ title, body, footer, size = 'md' }) {
        const b = ensureModalBackdrop();
        b.innerHTML = '';
        const modal = el('div', { class: 'm-modal', style: { maxWidth: size === 'lg' ? '780px' : (size === 'sm' ? '420px' : '560px') } });
        const head = el('div', { class: 'm-modal__head' },
            el('h3', {}, title || ''),
            el('button', { class: 'close-btn', onclick: closeModal, 'aria-label': 'Close' }, '×')
        );
        const bodyEl = el('div', { class: 'm-modal__body' });
        if (typeof body === 'string') bodyEl.innerHTML = body;
        else if (body) bodyEl.appendChild(body);
        modal.appendChild(head);
        modal.appendChild(bodyEl);
        if (footer) {
            const f = el('div', { class: 'm-modal__foot' });
            if (Array.isArray(footer)) footer.forEach(b2 => f.appendChild(b2));
            else if (typeof footer === 'string') f.innerHTML = footer;
            else f.appendChild(footer);
            modal.appendChild(f);
        }
        b.appendChild(modal);
        b.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        return { modal, body: bodyEl, close: closeModal };
    }
    function closeModal() {
        const b = $('.m-modal-backdrop');
        if (b) { b.classList.remove('is-open'); b.innerHTML = ''; }
        document.body.style.overflow = '';
    }

    /* ----------  CONFIRM  ---------- */
    function confirm(message, opts = {}) {
        return new Promise(resolve => {
            const yes = el('button', { class: 'm-btn m-btn--primary', onclick: () => { closeModal(); resolve(true); } }, opts.yesText || 'Confirm');
            const no  = el('button', { class: 'm-btn m-btn--ghost',   onclick: () => { closeModal(); resolve(false); } }, opts.noText  || 'Cancel');
            openModal({
                title: opts.title || 'Please confirm',
                body: el('p', { style: { margin: 0, color: 'var(--c-text-2)' } }, message),
                footer: [no, yes],
            });
        });
    }

    /* ----------  AVATAR  ---------- */
    function avatarColor(name) {
        const colors = ['#c8a253','#b18a3a','#8a6b29','#2e6db4','#2f9e58','#d99518','#c0392b'];
        let h = 0; for (const c of (name||'U')) h = (h*31 + c.charCodeAt(0)) % colors.length;
        return colors[h];
    }
    function avatarInitials(name) {
        return (name || 'U').split(/\s+/).slice(0,2).map(s => s[0]).join('').toUpperCase();
    }

    /* ----------  SIMPLE BAR / SPARKLINE (no chart lib)  ---------- */
    function sparkline(values, opts = {}) {
        const w = opts.width || 100, h = opts.height || 28;
        const max = Math.max(...values, 1), min = Math.min(...values, 0);
        const range = max - min || 1;
        const step = w / (values.length - 1 || 1);
        const pts = values.map((v, i) => `${i*step},${h - ((v - min)/range)*h}`).join(' ');
        const color = opts.color || 'var(--c-gold)';
        return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
            <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`;
    }

    return {
        money, num, date, datetime, dateTimeIso, dateOnlyIso, etDate, uuid,
        el, $, $$, clear, on, toast, openModal, closeModal, confirm,
        avatarColor, avatarInitials, sparkline,
        exportXlsx, exportCsv,
    };
})();