/**
 * Ethiopian/Gregorian Datepicker Component (datepicker.js)
 * VERSION: 1.9 - Integrates with MISESO app framework
 */
const EtGrDatePicker = (function() {
    'use strict';

    const datepickerStates = new WeakMap();
    let activePickerInstance = null;
    
    const _Exception = function (message) { this.message=message; this.name='DatePickerException'; console.error(this.name + ":", message); };
    const _startDayOfEthiopian = function (year) { const n = Math.floor(year / 100) - Math.floor(year / 400) - 4; const p = (year - 1) % 4 === 3; return p ? n + 1 : n; };
    
    const _toGregorian = function (etYear, etMonth, etDay) { 
        const i=[etYear,etMonth,etDay];
        if(i.some(v=>v===0||v===null||v===undefined)||i.length!==3){throw new _Exception(`Malformed ET Input: ${etYear}-${etMonth}-${etDay}`);}
        const isEtLeap=etYear%4===3;
        const md=(etMonth===13)?(isEtLeap?6:5):30;
        if(etMonth<1||etMonth>13||etDay<1||etDay>md){throw new _Exception(`Invalid ET date: ${etYear}-${etMonth}-${etDay}`);} 
        let etDayOfYear = 0; 
        for(let m = 1; m < etMonth; m++){ etDayOfYear += 30; } 
        etDayOfYear += etDay; 
        const newYearDayGcOffset = _startDayOfEthiopian(etYear); 
        let gregorianYearOfNewYear = etYear + 7; 
        const gcNewYearDate = new Date(Date.UTC(gregorianYearOfNewYear, 8, newYearDayGcOffset)); 
        gcNewYearDate.setUTCDate(gcNewYearDate.getUTCDate() + etDayOfYear - 1); 
        return [gcNewYearDate.getUTCFullYear(), gcNewYearDate.getUTCMonth() + 1, gcNewYearDate.getUTCDate()]; 
    };

    const _toEthiopian = function (gcYear, gcMonth, gcDay) { 
        const inputs=[gcYear, gcMonth, gcDay]; 
        if(inputs.some(v=>v===0||v===null||v===undefined)||inputs.length!==3){ throw new _Exception(`Malformed GC Input: ${gcYear}-${gcMonth}-${gcDay}`); } 
        const [year, month, date] = inputs; 
        const daysInGcMonthCheck=new Date(year,month,0).getDate(); 
        if(month<1||month>12||date<1||date>daysInGcMonthCheck){ throw new _Exception(`Invalid GC date: ${year}-${month}-${date}`); } 
        const gmd=[0,31,28,31,30,31,30,31,31,30,31,30,31]; 
        const isGcLeap=(year%4===0&&year%100!==0)||year%400===0; 
        if(isGcLeap){gmd[2]=29;} 
        let dayOfYearGC=0; 
        for(let j=1;j<month;j++){dayOfYearGC+=gmd[j];} 
        dayOfYearGC+=date; 
        let ethiopianYear = year - 7; 
        let newYearDayGcOffset = _startDayOfEthiopian(ethiopianYear); 
        let startOfEtInGcDayNum = 0; 
        for(let j=1; j<=8; j++){ startOfEtInGcDayNum += gmd[j]; } 
        startOfEtInGcDayNum += newYearDayGcOffset; 
        let etDayOfYear; 
        if (dayOfYearGC < startOfEtInGcDayNum) { 
            ethiopianYear -= 1; 
            newYearDayGcOffset = _startDayOfEthiopian(ethiopianYear); 
            const prevGcYear = year - 1; 
            const daysInPrevGcYear = (((prevGcYear % 4 === 0 && prevGcYear % 100 !== 0) || prevGcYear % 400 === 0) ? 366 : 365); 
            const prevGmd = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; 
            const isPrevGcLeap = (((prevGcYear % 4 === 0 && prevGcYear % 100 !== 0) || prevGcYear % 400 === 0)); 
            if(isPrevGcLeap) { prevGmd[2] = 29; } 
            let prevStartOfEtInGcDayNum = 0; 
            for(let j=1; j<=8; j++){ prevStartOfEtInGcDayNum += prevGmd[j]; } 
            prevStartOfEtInGcDayNum += newYearDayGcOffset; 
            etDayOfYear = (daysInPrevGcYear - prevStartOfEtInGcDayNum + 1) + dayOfYearGC; 
        } else { 
            etDayOfYear = dayOfYearGC - startOfEtInGcDayNum + 1; 
        } 
        const isActualEtLeap = ethiopianYear % 4 === 3; 
        const ethiopianMonthsDays=[0,30,30,30,30,30,30,30,30,30,30,30,30, isActualEtLeap ? 6 : 5]; 
        let ethiopianMonth=0; let ethiopianDay=0; let dayCounter = etDayOfYear; 
        for(let m=1; m<=13; m++){ 
            const daysInCurrentEtMonth = ethiopianMonthsDays[m]; 
            if(dayCounter <= daysInCurrentEtMonth){ ethiopianMonth=m; ethiopianDay=dayCounter; break; } 
            else { dayCounter -= daysInCurrentEtMonth; } 
        } 
        return[ethiopianYear, ethiopianMonth, Math.round(ethiopianDay)]; 
    };

    const ET_MONTHS = ["መስከረም", "ጥቅምት", "ኅዳር", "ታኅሣሥ", "ጥር", "የካቲት", "መጋቢት", "ሚያዝያ", "ግንቦት", "ሰኔ", "ሐምሌ", "ነሐሴ", "ጳጉሜን"];
    const ET_WEEKDAYS = ["እሑድ", "ሰኞ", "ማክሰኞ", "ረቡዕ", "ሐሙስ", "ዓርብ", "ቅዳሜ"];
    const GC_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const GC_WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const DEFAULT_OPTIONS = { defaultCalendar: 'ET', timePicker: false };
    const MOBILE_BREAKPOINT = 600;
    const todayGregorianDateObj = new Date();
    const gcToday = { year: todayGregorianDateObj.getFullYear(), monthIndex: todayGregorianDateObj.getMonth(), day: todayGregorianDateObj.getDate() };
    
    let etToday = null;
    try { etToday = _toEthiopian(gcToday.year, gcToday.monthIndex + 1, gcToday.day); etToday = { year: etToday[0], month: etToday[1], day: etToday[2] }; } 
    catch (e) { etToday = { year: new Date().getFullYear() - 8, month: 1, day: 1 }; }

    function createElements(options, inputId) {
        const container = document.createElement('div'); container.className = 'etgr-dp-container'; container.setAttribute('role', 'dialog'); container.id = `etgr-dp-${inputId}`;
        const timeSectionHTML = options.timePicker ? `<button type="button" class="etgr-dp-toggle-time-btn etgr-dp-footer-button">Set Time</button><div class="etgr-dp-time-section etgr-dp-hidden"><div class="etgr-dp-time-display-edit"><span class="etgr-dp-time-text">00:00</span><input type="time" class="etgr-dp-time-input etgr-dp-hidden" value="00:00"></div><button type="button" class="etgr-dp-time-edit-btn etgr-dp-footer-button">Edit</button><button type="button" class="etgr-dp-time-save-btn etgr-dp-footer-button etgr-dp-hidden">Save</button></div>` : '';
        container.innerHTML = `<div class="etgr-dp-header"><button type="button" class="etgr-dp-prev-month etgr-dp-nav-btn"><</button><div class="etgr-dp-month-year-selects"><select class="etgr-dp-month-select"></select><select class="etgr-dp-year-select"></select></div><button type="button" class="etgr-dp-next-month etgr-dp-nav-btn">></button><button type="button" class="etgr-dp-toggle-calendar"></button></div><div class="etgr-dp-weekdays"></div><div class="etgr-dp-days" role="grid"></div><div class="etgr-dp-footer"><button type="button" class="etgr-dp-today-btn etgr-dp-footer-button">Today</button>${timeSectionHTML}</div>`;
        const overlay = document.createElement('div'); overlay.className = 'etgr-dp-overlay';
        overlay.addEventListener('click', () => { if (activePickerInstance) { hideDatePicker(activePickerInstance); } });
        return { container, overlay };
    }

    function attachPickerEventListeners(pickerInstance) {
        const { container, options } = pickerInstance;
        container.querySelector('.etgr-dp-prev-month')?.addEventListener('click', () => handleMonthChange(pickerInstance, -1));
        container.querySelector('.etgr-dp-next-month')?.addEventListener('click', () => handleMonthChange(pickerInstance, 1));
        container.querySelector('.etgr-dp-month-select')?.addEventListener('change', () => handleDropdownChange(pickerInstance));
        container.querySelector('.etgr-dp-year-select')?.addEventListener('change', () => handleDropdownChange(pickerInstance));
        container.querySelector('.etgr-dp-toggle-calendar')?.addEventListener('click', () => handleToggleCalendar(pickerInstance));
        container.querySelector('.etgr-dp-today-btn')?.addEventListener('click', () => handleTodayClick(pickerInstance));
        container.querySelector('.etgr-dp-days')?.addEventListener('click', (event) => {
            const dE = event.target.closest('.etgr-dp-day');
            if (dE && !dE.classList.contains('etgr-dp-other-month')) { handleDateSelection(pickerInstance, dE); }
        });
        if (options.timePicker) {
            const tgl=container.querySelector('.etgr-dp-toggle-time-btn');
            const edt=container.querySelector('.etgr-dp-time-edit-btn');
            const sav=container.querySelector('.etgr-dp-time-save-btn');
            const inp=container.querySelector('.etgr-dp-time-input');
            tgl?.addEventListener('click', (e) => { e.stopPropagation(); handleToggleTime(pickerInstance); });
            edt?.addEventListener('click', (e) => { e.stopPropagation(); handleEditTime(pickerInstance); });
            sav?.addEventListener('click', (e) => { e.stopPropagation(); handleSaveTime(pickerInstance); });
        }
    }

    function parseInitialDate(dateString) {
        if (!dateString || typeof dateString !== 'string') return null;
        const dTP=dateString.trim().split(/ +/);
        const dP=dTP[0]; const tP=dTP.length > 1 ? dTP[1] : null;
        const ds=dP.split('-'); if (ds.length !== 3) return null;
        const y=parseInt(ds[0], 10); const m=parseInt(ds[1], 10); const d=parseInt(ds[2], 10);
        if (isNaN(y) || isNaN(m) || isNaN(d)) return null;
        try {
            const etC=_toEthiopian(y, m, d);
            return { selectedGcDate: { year: y, monthIndex: m - 1, day: d }, selectedEtDate: { year: etC[0], month: etC[1], day: etC[2] }, selectedTime: tP };
        } catch (e) { return null; }
    }

    function formatInputValue(state, options) {
        if (!state.selectedGcDate) return "";
        let dS = ""; const tS = (options.timePicker && state.selectedTime) ? ` ${state.selectedTime}` : "";
        if (state.currentCalendarMode === 'ET' && state.selectedEtDate) {
            dS = `ET ${state.selectedEtDate.year}/${String(state.selectedEtDate.month).padStart(2, '0')}/${String(state.selectedEtDate.day).padStart(2, '0')}`;
        } else {
            dS = `${state.selectedGcDate.year}-${String(state.selectedGcDate.monthIndex + 1).padStart(2, '0')}-${String(state.selectedGcDate.day).padStart(2, '0')}`;
        }
        return dS + tS;
    }

    function formatStorageValue(state, options) {
         if (!state.selectedGcDate) return "";
         const dP=`${state.selectedGcDate.year}-${String(state.selectedGcDate.monthIndex + 1).padStart(2, '0')}-${String(state.selectedGcDate.day).padStart(2, '0')}`;
         return (options.timePicker && state.selectedTime) ? `${dP} ${state.selectedTime}:00` : dP;
    }

    function updateInputElements(pickerInstance) {
        const { inputElement, hiddenInputElement, state, options } = pickerInstance;
        const vV = formatInputValue(state, options);
        const iso = formatStorageValue(state, options);
        inputElement.value = vV;
        // Always expose the ISO Gregorian value so non-form callers (DataStore, fetch)
        // can read it without depending on form submission. data-iso is the canonical read.
        inputElement.dataset.iso = iso;
        if (hiddenInputElement) { hiddenInputElement.value = iso; }
        inputElement.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function updateTimeSectionUI(pickerInstance) {
        const { container, state, options } = pickerInstance;
        if (!options.timePicker) return;
        const tS = container.querySelector('.etgr-dp-time-section');
        const tgl = container.querySelector('.etgr-dp-toggle-time-btn');
        const dsp = container.querySelector('.etgr-dp-time-text');
        const inp = container.querySelector('.etgr-dp-time-input');
        const edt = container.querySelector('.etgr-dp-time-edit-btn');
        const sav = container.querySelector('.etgr-dp-time-save-btn');
        
        if (state.selectedTime !== null) {
            tS.classList.remove('etgr-dp-hidden'); tgl.textContent = "Clear Time";
            dsp.textContent = state.selectedTime; inp.value = state.selectedTime;
            if (state.isTimeBeingEdited) {
                dsp.classList.add('etgr-dp-hidden'); inp.classList.remove('etgr-dp-hidden');
                edt.classList.add('etgr-dp-hidden'); sav.classList.remove('etgr-dp-hidden');
            } else {
                dsp.classList.remove('etgr-dp-hidden'); inp.classList.add('etgr-dp-hidden');
                edt.classList.remove('etgr-dp-hidden'); sav.classList.add('etgr-dp-hidden');
            }
        } else {
            tS.classList.add('etgr-dp-hidden'); tgl.textContent = "Set Time";
        }
    }

    function createCalendar(pickerInstance) {
        const { container, state } = pickerInstance;
        const daysContainer = container.querySelector('.etgr-dp-days');
        if (!daysContainer) return; daysContainer.innerHTML = '';
        
        const weekdaysContainer = container.querySelector('.etgr-dp-weekdays');
        if (weekdaysContainer) {
            weekdaysContainer.innerHTML = '';
            const weekdays = state.currentCalendarMode === 'ET' ? ET_WEEKDAYS : GC_WEEKDAYS;
            weekdays.forEach((d, i) => {
                const div = document.createElement('div'); div.textContent = d;
                if (i === 0 || i === 6) div.classList.add('etgr-dp-weekend-header');
                weekdaysContainer.appendChild(div);
            });
        }

        const mS=container.querySelector('.etgr-dp-month-select');
        const yS=container.querySelector('.etgr-dp-year-select');
        if (mS && yS) {
            mS.innerHTML=''; yS.innerHTML='';
            const cY = state.currentCalendarMode === 'ET' ? state.currentEtYear : state.currentGcYear;
            const cM = state.currentCalendarMode === 'ET' ? state.currentEtMonth : state.currentGcMonthIndex;
            for (let y = cY - 50; y <= cY + 50; y++) {
                const o = document.createElement('option'); o.value = y; o.textContent = y; o.selected = (y === cY); yS.appendChild(o);
            }
            const months = state.currentCalendarMode === 'ET' ? ET_MONTHS : GC_MONTHS;
            months.forEach((mN, i) => {
                const o = document.createElement('option'); o.value = state.currentCalendarMode === 'ET' ? i+1 : i; o.textContent = mN; o.selected = (o.value == cM); mS.appendChild(o);
            });
        }

        const mode = state.currentCalendarMode;
        const year = mode === 'ET' ? state.currentEtYear : state.currentGcYear;
        const month = mode === 'ET' ? state.currentEtMonth : state.currentGcMonthIndex;
        let daysInMonth, firstDayOfWeekGrid;

        if (mode === 'ET') {
            daysInMonth = (month === 13) ? (year % 4 === 3 ? 6 : 5) : 30;
            const gregConv = _toGregorian(year, month, 1);
            firstDayOfWeekGrid = new Date(Date.UTC(gregConv[0], gregConv[1] - 1, gregConv[2])).getUTCDay();
        } else {
            daysInMonth = new Date(year, month + 1, 0).getDate();
            firstDayOfWeekGrid = new Date(year, month, 1).getDay();
        }

        for (let i = 0; i < firstDayOfWeekGrid; i++) {
            daysContainer.appendChild(document.createElement('div')).className = 'etgr-dp-day etgr-dp-other-month';
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const dayCell = document.createElement('div'); dayCell.className = 'etgr-dp-day'; dayCell.dataset.day = day;
            const mainSpan = document.createElement('span'); mainSpan.className = 'etgr-dp-main-day'; mainSpan.textContent = day;
            dayCell.appendChild(mainSpan);
            
            let parallelStr = '--'; let dayOfWeek = -1;
            try {
                if (mode === 'ET') {
                    const cGC = _toGregorian(year, month, day); parallelStr = `${cGC[1]}/${cGC[2]}`;
                    dayOfWeek = new Date(Date.UTC(cGC[0], cGC[1] - 1, cGC[2])).getUTCDay();
                } else {
                    const cET = _toEthiopian(year, month + 1, day); parallelStr = `${cET[1]}/${cET[2]}`;
                    dayOfWeek = new Date(year, month, day).getDay();
                }
            } catch (err) { parallelStr = 'err'; }

            const parallelSpan = document.createElement('span'); parallelSpan.className = 'etgr-dp-parallel-date'; parallelSpan.textContent = parallelStr;
            dayCell.appendChild(parallelSpan);

            if (dayOfWeek === 0 || dayOfWeek === 6) dayCell.classList.add('etgr-dp-weekend-day');

            let isSelected = false;
            if (mode === 'ET' && state.selectedEtDate && state.selectedEtDate.year === year && state.selectedEtDate.month === month && state.selectedEtDate.day === day) isSelected = true;
            else if (mode === 'GC' && state.selectedGcDate && state.selectedGcDate.year === year && state.selectedGcDate.monthIndex === month && state.selectedGcDate.day === day) isSelected = true;
            if (isSelected) dayCell.classList.add('etgr-dp-selected');

            let isToday = false;
            if (mode === 'ET' && etToday && year === etToday.year && month === etToday.month && day === etToday.day) isToday = true;
            else if (mode === 'GC' && year === gcToday.year && month === gcToday.monthIndex && day === gcToday.day) isToday = true;
            if (isToday) dayCell.classList.add('etgr-dp-today');

            daysContainer.appendChild(dayCell);
        }
    }

    function handleDateSelection(pickerInstance, dayElement) {
        const { state } = pickerInstance;
        const day = parseInt(dayElement.dataset.day, 10);
        if (state.currentCalendarMode === 'ET') {
            state.selectedEtDate = { year: state.currentEtYear, month: state.currentEtMonth, day: day };
            const g=_toGregorian(state.currentEtYear, state.currentEtMonth, day);
            state.selectedGcDate = { year: g[0], monthIndex: g[1] - 1, day: g[2] };
        } else {
            state.selectedGcDate = { year: state.currentGcYear, monthIndex: state.currentGcMonthIndex, day: day };
            const e=_toEthiopian(state.currentGcYear, state.currentGcMonthIndex + 1, day);
            state.selectedEtDate = { year: e[0], month: e[1], day: e[2] };
        }
        updateInputElements(pickerInstance);
        hideDatePicker(pickerInstance);
    }

    function handleMonthChange(pickerInstance, delta) {
        const { state } = pickerInstance;
        if (state.currentCalendarMode === 'ET') {
            state.currentEtMonth += delta;
            if (state.currentEtMonth < 1) { state.currentEtMonth=13; state.currentEtYear--; }
            else if (state.currentEtMonth > 13) { state.currentEtMonth=1; state.currentEtYear++; }
        } else {
            state.currentGcMonthIndex += delta;
            if (state.currentGcMonthIndex < 0) { state.currentGcMonthIndex=11; state.currentGcYear--; }
            else if (state.currentGcMonthIndex > 11) { state.currentGcMonthIndex=0; state.currentGcYear++; }
        }
        createCalendar(pickerInstance);
    }

    function handleDropdownChange(pickerInstance) {
        const { container, state } = pickerInstance;
        const nY=parseInt(container.querySelector('.etgr-dp-year-select').value, 10);
        const nMV=parseInt(container.querySelector('.etgr-dp-month-select').value, 10);
        if (state.currentCalendarMode === 'ET') { state.currentEtYear=nY; state.currentEtMonth=nMV; }
        else { state.currentGcYear=nY; state.currentGcMonthIndex=nMV; }
        createCalendar(pickerInstance);
    }

    function handleToggleCalendar(pickerInstance) {
        const { container, state } = pickerInstance;
        const tB = container.querySelector('.etgr-dp-toggle-calendar');
        if (state.currentCalendarMode === 'ET') {
            state.currentCalendarMode='GC'; tB.textContent="ወደ ኢትዮጵያዊ";
            if (state.selectedGcDate) { state.currentGcYear = state.selectedGcDate.year; state.currentGcMonthIndex = state.selectedGcDate.monthIndex; }
        } else {
            state.currentCalendarMode='ET'; tB.textContent="Show Gregorian";
            if (state.selectedEtDate) { state.currentEtYear = state.selectedEtDate.year; state.currentEtMonth = state.selectedEtDate.month; }
        }
        createCalendar(pickerInstance);
        updateInputElements(pickerInstance);
    }

    function handleTodayClick(pickerInstance) {
        const { state } = pickerInstance;
        state.selectedEtDate={ ...etToday }; state.selectedGcDate={ ...gcToday };
        state.currentEtYear=etToday.year; state.currentEtMonth=etToday.month;
        state.currentGcYear=gcToday.year; state.currentGcMonthIndex=gcToday.monthIndex;
        updateInputElements(pickerInstance);
        hideDatePicker(pickerInstance);
    }

    function handleToggleTime(pickerInstance) {
         const { state } = pickerInstance;
         if (state.selectedTime === null) {
             state.selectedTime = `${String(todayGregorianDateObj.getHours()).padStart(2, '0')}:${String(todayGregorianDateObj.getMinutes()).padStart(2, '0')}`;
         } else { state.selectedTime=null; }
         updateTimeSectionUI(pickerInstance); updateInputElements(pickerInstance);
    }

    function handleEditTime(pickerInstance) {
         pickerInstance.state.isTimeBeingEdited=true; updateTimeSectionUI(pickerInstance);
         setTimeout(() => { const tI=pickerInstance.container.querySelector('.etgr-dp-time-input'); tI.focus(); tI.select(); }, 50);
    }

    function handleSaveTime(pickerInstance) {
         const { state, container } = pickerInstance;
         const tI=container.querySelector('.etgr-dp-time-input');
         if (tI && /^\d{2}:\d{2}$/.test(tI.value)) { state.selectedTime=tI.value; }
         state.isTimeBeingEdited=false; updateTimeSectionUI(pickerInstance); updateInputElements(pickerInstance);
    }

    function showDatePicker(pickerInstance) {
        const { inputElement, container, overlayElement, state } = pickerInstance;
        if (activePickerInstance && activePickerInstance !== pickerInstance) { hideDatePicker(activePickerInstance); }
        if (!document.body.contains(container)) { document.body.appendChild(container); }
        if (!document.body.contains(overlayElement)) { document.body.appendChild(overlayElement); }

        const inputRect = inputElement.getBoundingClientRect();
        const scrollY = window.scrollY || window.pageYOffset;
        const scrollX = window.scrollX || window.pageXOffset;
        container.style.top = `${inputRect.bottom + scrollY + 5}px`;
        container.style.left = `${Math.max(0, Math.min(inputRect.left + scrollX, document.body.clientWidth - 310))}px`;

        if (state.selectedGcDate) {
            state.currentGcYear=state.selectedGcDate.year; state.currentGcMonthIndex=state.selectedGcDate.monthIndex;
            state.currentEtYear=state.selectedEtDate.year; state.currentEtMonth=state.selectedEtDate.month;
        }
        
        container.querySelector('.etgr-dp-toggle-calendar').textContent = state.currentCalendarMode === 'ET' ? "Show Gregorian" : "ወደ ኢትዮጵያዊ";
        createCalendar(pickerInstance); updateTimeSectionUI(pickerInstance);
        
        if (window.innerWidth <= MOBILE_BREAKPOINT) { document.body.classList.add('etgr-dp-mobile-open'); }
        container.classList.add('etgr-dp-visible'); activePickerInstance = pickerInstance;
    }

    function hideDatePicker(pickerInstance) {
         if (!pickerInstance || !pickerInstance.container) return;
         pickerInstance.container.classList.remove('etgr-dp-visible');
         document.body.classList.remove('etgr-dp-mobile-open');
         if (activePickerInstance === pickerInstance) { activePickerInstance=null; }
    }

    document.addEventListener('click', function(event) {
        if (activePickerInstance) {
            const pickerContainer = activePickerInstance.container; const inputElement = activePickerInstance.inputElement; const overlayElement = activePickerInstance.overlayElement;
            if (event.target === overlayElement || (!pickerContainer.contains(event.target) && event.target !== inputElement)) {
                 hideDatePicker(activePickerInstance);
            }
        }
    });

    function init(selector, userOptions = {}) {
        const inputElements = document.querySelectorAll(selector);
        inputElements.forEach(inputElement => {
            const inputId = inputElement.id || `no-id-${Math.random().toString(36).substring(7)}`;
            if (inputElement.tagName !== 'INPUT' || datepickerStates.has(inputElement)) return;
            
            const options = { ...DEFAULT_OPTIONS, ...userOptions };
            const { container: datepickerContainer, overlay: overlayElement } = createElements(options, inputId);
            
            let hiddenInputElement = null;
            const visibleInputName = inputElement.getAttribute('name');
            // ALWAYS create a hidden ISO sibling so the Gregorian value is available
            // even when the input has no `name` attribute (which is the case for
            // our modal forms that POST via fetch() rather than form submit).
            hiddenInputElement = document.createElement('input');
            hiddenInputElement.type = 'hidden';
            hiddenInputElement.id = inputId + '-iso';
            hiddenInputElement.className = 'etgr-dp-iso';
            if (visibleInputName) hiddenInputElement.name = visibleInputName + '_iso';
            inputElement.parentNode?.insertBefore(hiddenInputElement, inputElement.nextSibling);

            let parsedInitial = parseInitialDate(inputElement.value);
            let iSEd = parsedInitial ? parsedInitial.selectedEtDate : { ...etToday };
            let iSGd = parsedInitial ? parsedInitial.selectedGcDate : { ...gcToday };
            let iST = parsedInitial ? parsedInitial.selectedTime : (options.timePicker ? `${String(todayGregorianDateObj.getHours()).padStart(2,'0')}:${String(todayGregorianDateObj.getMinutes()).padStart(2,'0')}` : null);

            const initialState = { selectedEtDate: iSEd, selectedGcDate: iSGd, selectedTime: iST, currentCalendarMode: options.defaultCalendar, currentEtYear: iSEd.year, currentEtMonth: iSEd.month, currentGcYear: iSGd.year, currentGcMonthIndex: iSGd.monthIndex, isTimeBeingEdited: false };
            const pickerInstance = { inputElement, hiddenInputElement, container: datepickerContainer, overlayElement, options, state: initialState };
            
            datepickerStates.set(inputElement, pickerInstance);
            attachPickerEventListeners(pickerInstance);
            
            inputElement.addEventListener('click', (event) => { event.stopPropagation(); if (activePickerInstance === pickerInstance) { hideDatePicker(pickerInstance); } else { showDatePicker(pickerInstance); } });
            inputElement.readOnly = true; inputElement.style.cursor = 'pointer'; inputElement.setAttribute('autocomplete', 'off');
            updateInputElements(pickerInstance);
        });
    }

    return { init: init };
})();