let uploadedFiles = [];
let allData = [];
let originalData = [];
let filteredData = [];
let charts = {};
let fileDataMap = {};
let currentView = 'all';
let currentFileIndex = 0;
let filtersActive = false;

const CONSTANTS = {
    PROCESSING_DELAY: 800,
    ALLOWED_EXTENSIONS: ['.xlsx', '.xls'],
    MAX_CHART_LABELS: 10
};

const DOM = {
    fileInput: document.getElementById('fileInput'),
    uploadZone: document.getElementById('uploadZone'),
    fileList: document.getElementById('fileList'),
    analyzeSection: document.getElementById('analyzeSection'),
    loading: document.getElementById('loading'),
    dashboard: document.getElementById('dashboard'),
    viewModeSelector: document.getElementById('viewModeSelector')
};

document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ App initialized');
    console.log('📋 Checking DOM elements...');
    console.log('fileInput:', DOM.fileInput);
    console.log('uploadZone:', DOM.uploadZone);
    console.log('fileList:', DOM.fileList);
    console.log('analyzeSection:', DOM.analyzeSection);
    
    if (!DOM.fileInput) {
        console.error('❌ fileInput element not found!');
    }
    if (!DOM.uploadZone) {
        console.error('❌ uploadZone element not found!');
    }
    if (!DOM.fileList) {
        console.error('❌ fileList element not found!');
    }
    
    setupEventListeners();
});

function setupEventListeners() {
    console.log('🔧 Setting up event listeners...');
    
    // File input change
    DOM.fileInput.addEventListener('change', handleFileSelect);
    console.log('✅ File input change listener added');
    
    // Select files button
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    if (selectFilesBtn) {
        selectFilesBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('🖱️ Select files button clicked');
            DOM.fileInput.click();
        });
        console.log('✅ Select files button listener added');
    }
    
    // Upload zone click
    DOM.uploadZone.addEventListener('click', function(e) {
        if (e.target.id !== 'selectFilesBtn' && !e.target.closest('#selectFilesBtn')) {
            console.log('🖱️ Upload zone clicked');
            DOM.fileInput.click();
        }
    });
    console.log('✅ Upload zone click listener added');
    
    // Drag and drop
    DOM.uploadZone.addEventListener('dragover', handleDragOver);
    DOM.uploadZone.addEventListener('dragleave', handleDragLeave);
    DOM.uploadZone.addEventListener('drop', handleDrop);
    console.log('✅ Drag and drop listeners added');
}

function handleDragOver(e) {
    e.preventDefault();
    DOM.uploadZone.classList.add('dragover');
}

function handleDragLeave() {
    DOM.uploadZone.classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    DOM.uploadZone.classList.remove('dragover');
    processFiles(e.dataTransfer.files);
}

function handleFileSelect(event) {
    console.log('========================================');
    console.log('📂 handleFileSelect triggered');
    console.log('Event:', event);
    console.log('Event.target:', event.target);
    
    const files = event.target.files;
    console.log('Files object:', files);
    console.log('Files selected:', files.length);
    
    if (files.length > 0) {
        for (let i = 0; i < files.length; i++) {
            console.log(`File ${i}:`, files[i].name, files[i].size, files[i].type);
        }
        console.log('Calling processFiles...');
        processFiles(files);
    } else {
        console.log('⚠️ No files selected');
    }
    
    console.log('Resetting file input...');
    DOM.fileInput.value = '';
    console.log('========================================');
}

function processFiles(fileList) {
    const files = Array.from(fileList);
    console.log('📁 processFiles called with', files.length, 'files');
    
    if (files.length === 0) return;
    
    let addedCount = 0;
    
    files.forEach(file => {
        console.log('Checking file:', file.name, 'Type:', file.type, 'Size:', file.size);
        
        if (isValidExcelFile(file)) {
            const exists = uploadedFiles.some(f => f.name === file.name && f.size === file.size);
            if (!exists) {
                uploadedFiles.push(file);
                addedCount++;
                console.log('✅ File added:', file.name);
            } else {
                showAlert('warning', `الملف ${file.name} موجود بالفعل`);
                console.log('⚠️ File already exists:', file.name);
            }
        } else {
            showAlert('danger', `الملف ${file.name} غير مدعوم. يرجى رفع ملفات Excel فقط`);
            console.log('❌ Invalid file:', file.name);
        }
    });
    
    console.log('Total files now:', uploadedFiles.length);
    
    if (addedCount > 0) {
        updateFileListUI();
        showAlert('success', `تم إضافة ${addedCount} ملف${addedCount > 1 ? 'ات' : ''} بنجاح`);
    }
}

function isValidExcelFile(file) {
    const fileName = file.name.toLowerCase();
    return CONSTANTS.ALLOWED_EXTENSIONS.some(ext => fileName.endsWith(ext));
}

function updateFileListUI() {
    console.log('📝 updateFileListUI called, files:', uploadedFiles.length);
    
    DOM.fileList.innerHTML = '';
    
    if (uploadedFiles.length === 0) {
        console.log('❌ No files to display');
        DOM.fileList.classList.remove('active');
        DOM.analyzeSection.style.display = 'none';
        return;
    }
    
    console.log('✅ Displaying', uploadedFiles.length, 'files');
    
    uploadedFiles.forEach((file, index) => {
        const fileItem = createFileItem(file, index);
        DOM.fileList.appendChild(fileItem);
    });
    
    DOM.fileList.classList.add('active');
    DOM.analyzeSection.style.display = 'block';
    
    console.log('✅ File list should be visible now');
    console.log('fileList classList:', DOM.fileList.classList.toString());
    console.log('fileList style.display:', DOM.fileList.style.display);
    
    const analyzeBtn = document.querySelector('#analyzeSection .btn:not(.btn-secondary)');
    if (analyzeBtn) {
        const hasAnalyzed = Object.keys(fileDataMap).length > 0;
        analyzeBtn.innerHTML = hasAnalyzed ? '🔄 إعادة التحليل' : '🚀 ابدأ التحليل';
    }
}

function createFileItem(file, index) {
    const fileItem = document.createElement('div');
    fileItem.className = 'file-item';
    fileItem.style.animationDelay = `${index * 0.05}s`;
    
    fileItem.innerHTML = `
        <div class="file-info">
            <div class="file-icon">📄</div>
            <div>
                <div class="file-name">${escapeHtml(file.name)}</div>
                <div class="file-size">${formatFileSize(file.size)}</div>
            </div>
        </div>
        <button class="remove-file" data-index="${index}">حذف</button>
    `;
    
    fileItem.querySelector('.remove-file').addEventListener('click', () => removeFile(index));
    return fileItem;
}

function removeFile(index) {
    const removedFile = uploadedFiles[index];
    uploadedFiles.splice(index, 1);
    
    if (fileDataMap[removedFile.name]) {
        delete fileDataMap[removedFile.name];
    }
    
    updateFileListUI();
    showAlert('info', `تم حذف الملف ${removedFile.name}`);
    
    if (uploadedFiles.length === 0) {
        DOM.dashboard.classList.remove('active');
        allData = [];
        fileDataMap = {};
    } else {
        const wasAnalyzed = Object.keys(fileDataMap).length > 0;
        if (wasAnalyzed) {
            showAlert('info', 'اضغط "ابدأ التحليل" لتحديث النتائج');
        }
    }
}

function clearFiles() {
    if (uploadedFiles.length === 0) {
        showAlert('warning', 'لا توجد ملفات لمسحها');
        return;
    }
    
    if (confirm('هل أنت متأكد من مسح جميع الملفات؟')) {
        uploadedFiles = [];
        allData = [];
        fileDataMap = {};
        
        updateFileListUI();
        DOM.dashboard.classList.remove('active');
        
        showAlert('success', 'تم مسح جميع الملفات');
    }
}

async function analyzeData() {
    if (uploadedFiles.length === 0) {
        showAlert('warning', 'الرجاء رفع ملف واحد على الأقل');
        return;
    }
    
    const isReAnalysis = Object.keys(fileDataMap).length > 0;
    
    DOM.loading.classList.add('active');
    DOM.dashboard.classList.remove('active');
    
    try {
        allData = [];
        fileDataMap = {};
        
        for (let i = 0; i < uploadedFiles.length; i++) {
            const file = uploadedFiles[i];
            const data = await readExcelFile(file);
            
            fileDataMap[file.name] = {
                data: data,
                fileName: file.name,
                fileSize: file.size,
                recordCount: data.length
            };
            
            allData.push(...data);
        }
        
        if (allData.length === 0) {
            throw new Error('لم يتم تحميل أي بيانات');
        }
        
        await delay(CONSTANTS.PROCESSING_DELAY);
        
        DOM.loading.classList.remove('active');
        DOM.dashboard.classList.add('active');
        
        toggleViewModeSelector(uploadedFiles.length > 1);
        switchView('all');
        
        const message = isReAnalysis 
            ? `✅ تم التحليل: ${allData.length.toLocaleString('en-US')} تذكرة`
            : `✅ تحليل ناجح: ${allData.length.toLocaleString('en-US')} تذكرة`;
        
        showAlert('success', message);
        scrollToDashboard();
        
        updateFileListUI();
        
    } catch (error) {
        showAlert('danger', error.message || 'حدث خطأ أثناء التحليل');
        DOM.loading.classList.remove('active');
    }
}

function readExcelFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { 
                    type: 'array',
                    cellStyles: true
                });
                
                if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
                    throw new Error('الملف لا يحتوي على أوراق عمل');
                }
                
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                
                let allData = XLSX.utils.sheet_to_json(worksheet, { 
                    raw: false,
                    defval: null
                });
                
                const totalRows = allData.length;
                
                if (worksheet['!rows']) {
                    const visibleData = [];
                    
                    allData.forEach((row, index) => {
                        const rowInfo = worksheet['!rows'][index + 1];
                        
                        if (!rowInfo || !rowInfo.hidden) {
                            visibleData.push(row);
                        }
                    });
                    
                    if (visibleData.length < totalRows) {
                        const hiddenCount = totalRows - visibleData.length;
                        console.log(`🔍 فلتر مكتشف: ${visibleData.length} مرئي، ${hiddenCount} مخفي`);
                        showAlert('success', `✅ قراءة ${visibleData.length.toLocaleString('en-US')} صف مفلتر (تجاهل ${hiddenCount.toLocaleString('en-US')} مخفي)`);
                        resolve(visibleData);
                        return;
                    }
                }
                
                console.log(`📊 تم قراءة ${totalRows} صف (بدون فلتر)`);
                resolve(allData);
                
            } catch (error) {
                reject(error);
            }
        };
        
        reader.onerror = () => reject(new Error('فشل في قراءة الملف'));
        reader.readAsArrayBuffer(file);
    });
}

function processData(data) {
    const stats = calculateStatistics(data);
    updateStatistics(stats);
    createCharts(stats);
    generateInsights(stats);
}

function calculateStatistics(data) {
    const stats = {
        total: data.length,
        byStatus: {},
        byPriority: {},
        byTeam: {},
        bySubject: {},
        byDate: {},
        byMonth: {},
        byYear: {},
        reopenedByMonth: {},
        resolutionTimes: [],
        resolutionTimeDistribution: {
            'أقل من يوم': 0,
            '1-3 أيام': 0,
            '3-7 أيام': 0,
            '7-14 يوم': 0,
            'أكثر من 14 يوم': 0
        },
        slaCompliance: {
            withinSLA: 0,
            exceededSLA: 0,
            noSLA: 0
        }
    };
    
    data.forEach(ticket => {
        countByField(stats.byStatus, ticket.Status || ticket.status);
        countByField(stats.byPriority, ticket.Priority || ticket.priority);
        countByField(stats.byTeam, ticket['Main Team'] || ticket.main_team);
        
        const subject = (ticket.Subject || ticket.subject || '').trim();
        if (subject) stats.bySubject[subject] = (stats.bySubject[subject] || 0) + 1;
        
        calculateResolutionTime(ticket, stats);
        calculateSLA(ticket, stats);
        groupByDate(ticket, stats);
        groupByYear(ticket, stats);
        trackReopenedTickets(ticket, stats);
    });
    
    if (stats.resolutionTimes.length > 0) {
        const sum = stats.resolutionTimes.reduce((a, b) => a + b, 0);
        stats.avgResolutionTime = sum / stats.resolutionTimes.length;
    } else {
        stats.avgResolutionTime = 0;
    }
    
    return stats;
}

function countByField(obj, value) {
    const key = String(value || 'unknown').toLowerCase().trim();
    obj[key] = (obj[key] || 0) + 1;
}

function calculateResolutionTime(ticket, stats) {
    try {
        const created = new Date(ticket['Created At'] || ticket['Created On']);
        const solved = new Date(ticket['Solved At'] || ticket['Completed At']);
        
        if (!isNaN(created.getTime()) && !isNaN(solved.getTime())) {
            const diffDays = (solved - created) / (1000 * 60 * 60 * 24);
            
            if (diffDays >= 0 && diffDays < 365) {
                stats.resolutionTimes.push(diffDays);
                
                if (diffDays < 1) stats.resolutionTimeDistribution['أقل من يوم']++;
                else if (diffDays < 3) stats.resolutionTimeDistribution['1-3 أيام']++;
                else if (diffDays < 7) stats.resolutionTimeDistribution['3-7 أيام']++;
                else if (diffDays < 14) stats.resolutionTimeDistribution['7-14 يوم']++;
                else stats.resolutionTimeDistribution['أكثر من 14 يوم']++;
            }
        }
    } catch (e) {}
}

function calculateSLA(ticket, stats) {
    const created = new Date(ticket['Created At'] || ticket['Created On'] || '');
    const solved = new Date(ticket['Solved At'] || ticket['Completed At'] || '');

    if (isNaN(created) || isNaN(solved)) {
        stats.slaCompliance.noSLA++;
        return;
    }

    // العمود ممكن يكون عدد ساعات أو تاريخ، وإذا فاضي نفترض 72 ساعة
    const sla = String(ticket['SLA TimeStamp'] || 72).trim();
    const dueDate = new Date(sla);
    const isHours = /^\d+(\.\d+)?$/.test(sla) || isNaN(dueDate);
    const deadline = isHours ? new Date(created.getTime() + parseFloat(sla) * 3600000) : dueDate;

    if (solved <= deadline) stats.slaCompliance.withinSLA++;
    else stats.slaCompliance.exceededSLA++;
}
}

function groupByDate(ticket, stats) {
    try {
        const dateField = ticket['Created At'] || ticket['Created On'];
        if (dateField) {
            const date = new Date(dateField);
            if (!isNaN(date.getTime())) {
                const dateKey = date.toISOString().split('T')[0];
                stats.byDate[dateKey] = (stats.byDate[dateKey] || 0) + 1;
                
                const monthKey = date.toISOString().substring(0, 7);
                stats.byMonth[monthKey] = (stats.byMonth[monthKey] || 0) + 1;
            }
        }
    } catch (e) {}
}

function groupByYear(ticket, stats) {
    try {
        const dateField = ticket['Created At'] || ticket['Created On'];
        if (dateField) {
            const date = new Date(dateField);
            if (!isNaN(date.getTime())) {
                const year = date.getFullYear();
                const month = date.getMonth(); // 0-11
                
                if (!stats.byYear[year]) {
                    stats.byYear[year] = {
                        total: 0,
                        closed: 0,
                        open: 0,
                        reopened: 0,
                        resolutionTimes: [],
                        withinSLA: 0,
                        exceededSLA: 0,
                        byMonth: {} // NEW: monthly breakdown
                    };
                }
                
                // Initialize month if not exists
                if (!stats.byYear[year].byMonth[month]) {
                    stats.byYear[year].byMonth[month] = {
                        total: 0,
                        closed: 0,
                        withinSLA: 0,
                        exceededSLA: 0
                    };
                }
                
                stats.byYear[year].total++;
                stats.byYear[year].byMonth[month].total++;
                
                // Track reopened tickets
                const reopenCount = parseInt(ticket['Reopen Count'] || ticket['Reopened'] || ticket.reopened || 0);
                const status = (ticket.Status || ticket.status || '').toLowerCase();
                if (reopenCount > 0 || status.includes('reopen')) {
                    stats.byYear[year].reopened++;
                }
                
                if (status === 'closed' || status === 'solved') {
                    stats.byYear[year].closed++;
                    stats.byYear[year].byMonth[month].closed++;
                    
                    try {
                        const created = new Date(ticket['Created At'] || ticket['Created On']);
                        const solved = new Date(ticket['Solved At'] || ticket['Completed At']);
                        if (!isNaN(created.getTime()) && !isNaN(solved.getTime())) {
                            const diffTime = Math.abs(solved - created);
                            const diffDays = diffTime / (1000 * 60 * 60 * 24);
                            stats.byYear[year].resolutionTimes.push(diffDays);
                        }
                    } catch (e) {}
                } else {
                    stats.byYear[year].open++;
                }
                
                const slaTimestamp = ticket['SLA TimeStamp'] || ticket.sla_timestamp;
                if (slaTimestamp) {
                    const slaDate = new Date(slaTimestamp);
                    if (!isNaN(slaDate.getTime())) {
                        if (status === 'closed' || status === 'solved') {
                            const solvedDate = new Date(ticket['Solved At'] || ticket['Completed At']);
                            if (!isNaN(solvedDate.getTime())) {
                                if (solvedDate <= slaDate) {
                                    stats.byYear[year].withinSLA++;
                                    stats.byYear[year].byMonth[month].withinSLA++;
                                } else {
                                    stats.byYear[year].exceededSLA++;
                                    stats.byYear[year].byMonth[month].exceededSLA++;
                                }
                            }
                        }
                    }
                }
            }
        }
    } catch (e) {}
}

function trackReopenedTickets(ticket, stats) {
    try {
        // Check if ticket was reopened
        // Common indicators: status history, reopened count, reopen date
        const reopenCount = parseInt(ticket['Reopen Count'] || ticket['Reopened'] || ticket.reopened || 0);
        const status = (ticket.Status || ticket.status || '').toLowerCase();
        
        // Get the date (created or updated date)
        const dateField = ticket['Created At'] || ticket['Created On'] || ticket['Updated At'];
        if (dateField) {
            const date = new Date(dateField);
            if (!isNaN(date.getTime())) {
                const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                
                if (!stats.reopenedByMonth[monthKey]) {
                    stats.reopenedByMonth[monthKey] = {
                        total: 0,
                        reopened: 0,
                        percentage: 0
                    };
                }
                
                stats.reopenedByMonth[monthKey].total++;
                
                // Count as reopened if:
                // 1. Has reopen count > 0
                // 2. Status contains "reopen" or "reopened"
                if (reopenCount > 0 || status.includes('reopen')) {
                    stats.reopenedByMonth[monthKey].reopened++;
                }
            }
        }
    } catch (e) {
        console.log('Error tracking reopened ticket:', e);
    }
}

function updateStatistics(stats) {
    updateElement('totalTickets', stats.total.toLocaleString('en-US'));
    
    const closed = (stats.byStatus['closed'] || 0) + (stats.byStatus['solved'] || 0);
    updateElement('closedTickets', closed.toLocaleString('en-US'));
    
    const opened = (stats.byStatus['open'] || 0) + (stats.byStatus['opened'] || 0) + (stats.byStatus['pending'] || 0);
    updateElement('openTickets', opened.toLocaleString('en-US'));
    
    const avgTime = stats.avgResolutionTime ? stats.avgResolutionTime.toFixed(1) : '0';
    updateElement('avgResolutionTime', avgTime);
    
    const closureRate = stats.total > 0 ? ((closed / stats.total) * 100).toFixed(1) : 0;
    updateElement('closureRate', `${closureRate}%`);
    
    const gaugeNeedle = document.querySelector('.gauge-needle');
    if (gaugeNeedle) {
        const rotation = (closureRate / 100) * 180 - 90;
        gaugeNeedle.style.transform = `translateX(-50%) rotate(${rotation}deg)`;
    }
}

function updateElement(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}

function createCharts(stats) {
    destroyAllCharts();
    
    createStatusChart(stats.byStatus);
    createPriorityChart(stats.byPriority);
    createTeamChart(stats.byTeam);
    createResolutionTimeChart(stats.resolutionTimeDistribution);
    createMonthlyChart(stats.byMonth);
    createSLAChart(stats.slaCompliance);
    createTopIssuesTable(stats.bySubject);
}

function destroyAllCharts() {
    Object.values(charts).forEach(chart => {
        if (chart && typeof chart.destroy === 'function') chart.destroy();
    });
    charts = {};
}

function createStatusChart(data) {
    const ctx = document.getElementById('statusChart');
    if (!ctx) return;
    
    const labels = Object.keys(data);
    const values = Object.values(data);
    
    const colorMap = {
        'closed': '#10B981',
        'solved': '#3B82F6',
        'open': '#F59E0B',
        'opened': '#F59E0B',
        'pending': '#EF4444'
    };
    
    const backgroundColors = labels.map(label => colorMap[label] || '#9CA3AF');
    
    charts.status = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: backgroundColors,
                borderWidth: 0
            }]
        },
        options: getChartOptions('doughnut', values)
    });
}

function createPriorityChart(data) {
    const ctx = document.getElementById('priorityChart');
    if (!ctx) return;
    
    const sortedData = sortAndLimitData(data, CONSTANTS.MAX_CHART_LABELS);
    const labels = Object.keys(sortedData);
    const values = Object.values(sortedData);
    
    const colorMap = {
        'critical': '#DC2626',
        'high': '#F59E0B',
        'medium': '#3B82F6',
        'low': '#10B981'
    };
    
    const backgroundColors = labels.map(label => colorMap[label] || '#9CA3AF');
    
    charts.priority = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'عدد التذاكر',
                data: values,
                backgroundColor: backgroundColors,
                borderRadius: 8
            }]
        },
        options: getChartOptions('bar')
    });
}

function createTeamChart(data) {
    const ctx = document.getElementById('teamChart');
    if (!ctx) return;
    
    const sortedData = sortAndLimitData(data, CONSTANTS.MAX_CHART_LABELS);
    const labels = Object.keys(sortedData);
    const values = Object.values(sortedData);
    
    const isSingleTeam = labels.length === 1;
    
    charts.team = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'عدد التذاكر',
                data: values,
                backgroundColor: isSingleTeam 
                    ? ['#0A4D68'] 
                    : values.map((_, i) => {
                        const colors = ['#0A4D68', '#088395', '#05BFDB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];
                        return colors[i % colors.length];
                    }),
                borderRadius: 8,
                barThickness: isSingleTeam ? 100 : undefined,
                maxBarThickness: isSingleTeam ? 150 : 80
            }]
        },
        options: {
            ...getChartOptions('bar'),
            scales: {
                ...getChartOptions('bar').scales,
                x: {
                    ...getChartOptions('bar').scales?.x,
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

function createTrendChart(data) {
    const ctx = document.getElementById('trendChart');
    if (!ctx) return;
    
    const sorted = Object.entries(data)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .slice(-30);
    
    const labels = sorted.map(([date]) => formatDateLabel(date));
    const values = sorted.map(([, count]) => count);
    
    charts.trend = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'عدد التذاكر',
                data: values,
                borderColor: '#0A4D68',
                backgroundColor: 'rgba(10, 77, 104, 0.1)',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#0A4D68',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 4
            }]
        },
        options: getChartOptions('line')
    });
}

function createResolutionTimeChart(data) {
    const ctx = document.getElementById('resolutionTimeChart');
    if (!ctx) return;
    
    const labels = Object.keys(data);
    const values = Object.values(data);
    const colors = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#DC2626'];
    
    charts.resolutionTime = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'عدد التذاكر',
                data: values,
                backgroundColor: colors,
                borderRadius: 8
            }]
        },
        options: getChartOptions('bar')
    });
}

function createMonthlyChart(data) {
    const ctx = document.getElementById('monthlyChart');
    if (!ctx) return;
    
    const sorted = Object.entries(data).sort((a, b) => a[0].localeCompare(b[0]));
    const labels = sorted.map(([month]) => formatMonthLabel(month));
    const values = sorted.map(([, count]) => count);
    
    charts.monthly = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'عدد التذاكر',
                data: values,
                borderColor: '#05BFDB',
                backgroundColor: 'rgba(5, 191, 219, 0.1)',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#05BFDB',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 5
            }]
        },
        options: getChartOptions('line')
    });
}

function createSLAChart(data) {
    const ctx = document.getElementById('slaChart');
    if (!ctx) return;
    
    const labels = ['ضمن SLA', 'تجاوز SLA', 'بدون SLA'];
    const values = [data.withinSLA, data.exceededSLA, data.noSLA];
    const colors = ['#10B981', '#EF4444', '#9CA3AF'];
    
    charts.sla = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: colors,
                borderWidth: 0
            }]
        },
        options: getChartOptions('doughnut', values)
    });
}

function createYearlyChart(yearData) {
    const ctx = document.getElementById('yearlyChart');
    if (!ctx) return;
    
    const years = Object.keys(yearData).sort();
    
    // Calculate percentages for each year
    const closureRates = years.map(year => {
        const total = yearData[year].total;
        const closed = yearData[year].closed;
        return total > 0 ? parseFloat(((closed / total) * 100).toFixed(1)) : 0;
    });
    
    const reopenedRates = years.map(year => {
        const total = yearData[year].total;
        const reopened = yearData[year].reopened || 0;
        return total > 0 ? parseFloat(((reopened / total) * 100).toFixed(1)) : 0;
    });
    
    // Calculate speed improvement percentage (inverse - lower is better)
    const avgResolutionTimes = years.map(year => {
        const times = yearData[year].resolutionTimes;
        if (times && times.length > 0) {
            const sum = times.reduce((a, b) => a + b, 0);
            return parseFloat((sum / times.length).toFixed(1));
        }
        return 0;
    });
    
    const baselineTime = avgResolutionTimes[0] || 1;
    const speedImprovements = avgResolutionTimes.map(time => {
        if (baselineTime === 0) return 0;
        const improvement = ((baselineTime - time) / baselineTime) * 100;
        return parseFloat(improvement.toFixed(1));
    });
    
    charts.yearly = new Chart(ctx, {
        type: 'line',
        data: {
            labels: years,
            datasets: [
                {
                    label: 'معدل الإغلاق (%)',
                    data: closureRates,
                    borderColor: '#10B981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderWidth: 4,
                    pointRadius: 9,
                    pointHoverRadius: 13,
                    pointBackgroundColor: '#10B981',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 3,
                    pointHoverBorderWidth: 4,
                    tension: 0.3,
                    fill: false
                },
                {
                    label: 'سرعة الحل (%)',
                    data: speedImprovements,
                    borderColor: '#8B5CF6',
                    backgroundColor: 'rgba(139, 92, 246, 0.1)',
                    borderWidth: 4,
                    pointRadius: 9,
                    pointHoverRadius: 13,
                    pointBackgroundColor: '#8B5CF6',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 3,
                    pointHoverBorderWidth: 4,
                    tension: 0.3,
                    fill: false
                },
                {
                    label: 'نسبة المُعاد فتحها (%)',
                    data: reopenedRates,
                    borderColor: '#EF4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    borderWidth: 4,
                    pointRadius: 9,
                    pointHoverRadius: 13,
                    pointBackgroundColor: '#EF4444',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 3,
                    pointHoverBorderWidth: 4,
                    tension: 0.3,
                    fill: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false
            },
            animation: {
                duration: 1800,
                easing: 'easeInOutQuart'
            },
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        font: { family: 'IBM Plex Sans Arabic', size: 15, weight: '700' },
                        usePointStyle: true,
                        padding: 25,
                        boxWidth: 18,
                        boxHeight: 18
                    }
                },
                title: {
                    display: true,
                    text: 'التطور السنوي للأداء 📊⚡',
                    font: { family: 'IBM Plex Sans Arabic', size: 24, weight: 'bold' },
                    padding: { top: 20, bottom: 35 },
                    color: '#0A4D68'
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.9)',
                    padding: 22,
                    titleFont: { family: 'IBM Plex Sans Arabic', size: 18, weight: 'bold' },
                    bodyFont: { family: 'IBM Plex Sans Arabic', size: 16 },
                    borderColor: 'rgba(255, 255, 255, 0.4)',
                    borderWidth: 2,
                    displayColors: true,
                    boxWidth: 22,
                    boxHeight: 22,
                    callbacks: {
                        title: function(tooltipItems) {
                            return `سنة ${tooltipItems[0].label}`;
                        },
                        label: function(context) {
                            const label = context.dataset.label || '';
                            const value = context.parsed.y;
                            const yearIndex = context.dataIndex;
                            
                            let trend = '';
                            if (yearIndex > 0) {
                                let prevValue;
                                if (label.includes('معدل الإغلاق')) {
                                    prevValue = closureRates[yearIndex - 1];
                                } else if (label.includes('سرعة الحل')) {
                                    prevValue = speedImprovements[yearIndex - 1];
                                } else {
                                    prevValue = reopenedRates[yearIndex - 1];
                                }
                                
                                const diff = (value - prevValue).toFixed(1);
                                if (diff > 0) {
                                    trend = ` (↗ +${diff}%)`;
                                } else if (diff < 0) {
                                    trend = ` (↘ ${diff}%)`;
                                } else {
                                    trend = ' (→ ثابت)';
                                }
                            }
                            
                            if (label.includes('سرعة الحل')) {
                                const actualTime = avgResolutionTimes[yearIndex];
                                return `${label}: ${value}% (${actualTime} يوم)${trend}`;
                            }
                            
                            return `${label}: ${value}%${trend}`;
                        },
                        footer: function(tooltipItems) {
                            const yearIndex = tooltipItems[0].dataIndex;
                            const closureRate = closureRates[yearIndex];
                            const speedImprovement = speedImprovements[yearIndex];
                            const reopenedRate = reopenedRates[yearIndex];
                            
                            let footer = [];
                            
                            if (closureRate >= 95) {
                                footer.push('⭐⭐⭐ إغلاق استثنائي');
                            } else if (closureRate >= 90) {
                                footer.push('⭐⭐ إغلاق ممتاز');
                            } else if (closureRate >= 85) {
                                footer.push('⭐ إغلاق جيد جداً');
                            }
                            
                            if (speedImprovement >= 80) {
                                footer.push('⚡⚡⚡ سرعة رهيبة');
                            } else if (speedImprovement >= 60) {
                                footer.push('⚡⚡ سرعة عالية');
                            } else if (speedImprovement >= 40) {
                                footer.push('⚡ تحسن ملحوظ');
                            }
                            
                            if (reopenedRate <= 2) {
                                footer.push('💎 جودة استثنائية');
                            } else if (reopenedRate <= 5) {
                                footer.push('✨ جودة عالية');
                            } else if (reopenedRate > 10) {
                                footer.push('⚠️ يحتاج تحسين الجودة');
                            }
                            
                            return footer.join(' • ');
                        }
                    }
                }
            },
            scales: {
                y: {
                    min: 0,
                    max: 100,
                    title: {
                        display: true,
                        text: 'النسبة المئوية (%)',
                        font: { family: 'IBM Plex Sans Arabic', size: 18, weight: '700' },
                        color: '#0A4D68'
                    },
                    ticks: {
                        font: { family: 'IBM Plex Sans Arabic', size: 16, weight: '600' },
                        color: '#0A4D68',
                        callback: function(value) {
                            return value + '%';
                        }
                    },
                    grid: {
                        color: 'rgba(10, 77, 104, 0.15)',
                        lineWidth: 1
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'السنة',
                        font: { family: 'IBM Plex Sans Arabic', size: 18, weight: '700' },
                        color: '#0A4D68'
                    },
                    ticks: {
                        font: { family: 'IBM Plex Sans Arabic', size: 17, weight: 'bold' },
                        color: '#0A4D68'
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

function getChartOptions(type, values = null) {
    const baseOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    font: { family: 'IBM Plex Sans Arabic', size: 12 },
                    padding: 15,
                    usePointStyle: true
                }
            }
        }
    };
    
    if (type === 'doughnut' && values) {
        baseOptions.plugins.tooltip = {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            padding: 12,
            titleFont: { size: 14, family: 'IBM Plex Sans Arabic' },
            bodyFont: { size: 13, family: 'IBM Plex Sans Arabic' },
            callbacks: {
                label: function(context) {
                    const total = values.reduce((a, b) => a + b, 0);
                    const percentage = total > 0 ? ((context.parsed / total) * 100).toFixed(1) : 0;
                    return `${context.label}: ${context.parsed.toLocaleString('en-US')} (${percentage}%)`;
                }
            }
        };
    }
    
    return baseOptions;
}

function createTopIssuesTable(data) {
    const tbody = document.querySelector('#topIssuesTable tbody');
    const tableCard = tbody?.closest('.card');
    
    if (!tbody) return;
    
    if (tableCard) {
        tableCard.style.transition = 'all 0.3s ease';
        tableCard.style.backgroundColor = '#E0F2FE';
        tableCard.style.transform = 'scale(1.02)';
    }
    
    const table = tbody.closest('table');
    if (table) {
        table.style.opacity = '0.3';
        table.style.transition = 'opacity 0.3s';
    }
    
    tbody.innerHTML = '';
    
    if (!data || Object.keys(data).length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" style="text-align: center; padding: 2rem; color: #64748B;">لا توجد بيانات</td></tr>';
        
        setTimeout(() => {
            if (table) table.style.opacity = '1';
            if (tableCard) {
                tableCard.style.backgroundColor = '';
                tableCard.style.transform = '';
            }
        }, 300);
        return;
    }
    
    const total = Object.values(data).reduce((a, b) => a + b, 0);
    const sorted = Object.entries(data)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);
    
    sorted.forEach(([subject, count], index) => {
        const percentage = total > 0 ? ((count / total) * 100).toFixed(1) : 0;
        const row = createIssueRow(subject, count, percentage, index);
        tbody.appendChild(row);
    });
    
    setTimeout(() => {
        if (table) table.style.opacity = '1';
        if (tableCard) {
            setTimeout(() => {
                tableCard.style.backgroundColor = '';
                tableCard.style.transform = '';
            }, 300);
        }
    }, 100);
}

function createIssueRow(subject, count, percentage, index) {
    const row = document.createElement('tr');
    row.style.opacity = '0';
    row.style.animation = `fadeInUp 0.4s ease-out ${index * 0.05}s forwards`;
    row.style.cursor = 'pointer';
    row.style.transition = 'all 0.3s ease';
    
    row.onmouseenter = function() {
        this.style.backgroundColor = '#F0F9FF';
        this.style.transform = 'translateX(-5px)';
    };
    row.onmouseleave = function() {
        this.style.backgroundColor = '';
        this.style.transform = '';
    };
    
    row.onclick = () => showIssueDetails(subject);
    
    row.innerHTML = `
        <td>${escapeHtml(subject.substring(0, 80))}${subject.length > 80 ? '...' : ''}</td>
        <td><strong>${count.toLocaleString('en-US')}</strong></td>
        <td><span class="badge badge-warning">${percentage}%</span></td>
    `;
    
    return row;
}

function showIssueDetails(subject) {
    const dataToAnalyze = currentView === 'all' ? allData : 
        (fileDataMap[Object.keys(fileDataMap)[currentFileIndex]]?.data || allData);
    
    const issueTickets = dataToAnalyze.filter(ticket => {
        const ticketSubject = String(ticket.Subject || ticket.subject || '').trim();
        return ticketSubject === subject;
    });
    
    if (issueTickets.length === 0) {
        showAlert('warning', 'لم يتم العثور على تذاكر لهذه المشكلة');
        return;
    }
    
    const analysis = analyzeIssue(subject, issueTickets);
    displayIssueModal(analysis);
}

function analyzeIssue(subject, tickets) {
    const analysis = {
        subject: subject,
        totalTickets: tickets.length,
        status: {},
        priority: {},
        resolutionTimes: [],
        avgResolutionTime: 0,
        closureRate: 0,
        recommendations: [],
        examples: []
    };
    
    tickets.forEach(ticket => {
        countByField(analysis.status, ticket.Status || ticket.status);
        countByField(analysis.priority, ticket.Priority || ticket.priority);
        
        try {
            const created = new Date(ticket['Created At'] || ticket['Created On']);
            const solved = new Date(ticket['Solved At'] || ticket['Completed At']);
            
            if (!isNaN(created.getTime()) && !isNaN(solved.getTime())) {
                const diffDays = (solved - created) / (1000 * 60 * 60 * 24);
                if (diffDays >= 0 && diffDays < 365) {
                    analysis.resolutionTimes.push(diffDays);
                }
            }
        } catch (e) {}
    });
    
    if (analysis.resolutionTimes.length > 0) {
        const sum = analysis.resolutionTimes.reduce((a, b) => a + b, 0);
        analysis.avgResolutionTime = sum / analysis.resolutionTimes.length;
    }
    
    const closed = (analysis.status['closed'] || 0) + (analysis.status['solved'] || 0);
    analysis.closureRate = (closed / analysis.totalTickets * 100);
    
    analysis.recommendations = generateIssueRecommendations(analysis);
    
    analysis.examples = tickets.slice(0, 5).map(ticket => ({
        id: ticket.TicketID || ticket.ticket_id || 'N/A',
        status: ticket.Status || ticket.status || 'N/A',
        priority: ticket.Priority || ticket.priority || 'N/A',
        created: ticket['Created At'] || ticket['Created On'] || 'N/A',
        team: ticket['Main Team'] || ticket.main_team || 'N/A'
    }));
    
    return analysis;
}

function generateIssueRecommendations(analysis) {
    const recommendations = [];
    
    if (analysis.closureRate >= 95) {
        recommendations.push({
            type: 'success',
            icon: '✅',
            title: 'معدل إغلاق ممتاز',
            text: `${analysis.closureRate.toFixed(1)}% من التذاكر تم حلها - أداء رائع!`
        });
    } else if (analysis.closureRate >= 80) {
        recommendations.push({
            type: 'warning',
            icon: '⚠️',
            title: 'معدل إغلاق جيد',
            text: `${analysis.closureRate.toFixed(1)}% - يمكن تحسينه`
        });
    } else {
        recommendations.push({
            type: 'danger',
            icon: '❌',
            title: 'معدل إغلاق منخفض',
            text: `${analysis.closureRate.toFixed(1)}% - يحتاج تحسين عاجل`
        });
    }
    
    if (analysis.avgResolutionTime > 0) {
        if (analysis.avgResolutionTime <= 1) {
            recommendations.push({
                type: 'success',
                icon: '⚡',
                title: 'سرعة حل ممتازة',
                text: `متوسط ${analysis.avgResolutionTime.toFixed(1)} يوم - الفريق سريع جداً!`
            });
        } else if (analysis.avgResolutionTime <= 3) {
            recommendations.push({
                type: 'success',
                icon: '✅',
                title: 'سرعة حل جيدة',
                text: `متوسط ${analysis.avgResolutionTime.toFixed(1)} يوم - أداء جيد`
            });
        } else if (analysis.avgResolutionTime <= 7) {
            recommendations.push({
                type: 'warning',
                icon: '⏱️',
                title: 'سرعة حل مقبولة',
                text: `متوسط ${analysis.avgResolutionTime.toFixed(1)} يوم - يمكن تحسينه`
            });
        } else {
            recommendations.push({
                type: 'danger',
                icon: '🐌',
                title: 'بطء في الحل',
                text: `متوسط ${analysis.avgResolutionTime.toFixed(1)} يوم - يحتاج تحسين عاجل`
            });
        }
    }
    
    if (analysis.totalTickets > 1000) {
        recommendations.push({
            type: 'warning',
            icon: '🔁',
            title: 'مشكلة متكررة جداً',
            text: `${analysis.totalTickets.toLocaleString('en-US')} تذكرة - يُنصح بإنشاء حل دائم`
        });
        
        recommendations.push({
            type: 'info',
            icon: '💡',
            title: 'إجراء مقترح',
            text: 'إنشاء دليل إرشادي أو self-service للمستخدمين'
        });
    } else if (analysis.totalTickets > 500) {
        recommendations.push({
            type: 'info',
            icon: '📊',
            title: 'مشكلة شائعة',
            text: `${analysis.totalTickets.toLocaleString('en-US')} تذكرة - توثيق الحل يساعد`
        });
    }
    
    if (analysis.avgResolutionTime <= 2 && analysis.closureRate >= 95) {
        recommendations.push({
            type: 'success',
            icon: '🏆',
            title: 'مثال للتميز',
            text: 'يمكن استخدام هذه المشكلة كنموذج تدريبي للفرق الأخرى'
        });
    }
    
    const highPriority = (analysis.priority['critical'] || 0) + (analysis.priority['high'] || 0);
    const highPriorityRate = (highPriority / analysis.totalTickets * 100);
    
    if (highPriorityRate > 70) {
        recommendations.push({
            type: 'danger',
            icon: '🚨',
            title: 'أولوية عالية جداً',
            text: `${highPriorityRate.toFixed(0)}% من التذاكر حرجة - تحتاج اهتمام فوري`
        });
    }
    
    return recommendations;
}

function displayIssueModal(analysis) {
    const modal = document.getElementById('issueModal');
    const content = document.getElementById('issueModalContent');
    
    const timeBuckets = {
        'أقل من يوم': 0,
        '1-3 أيام': 0,
        '3-7 أيام': 0,
        'أكثر من 7 أيام': 0
    };
    
    analysis.resolutionTimes.forEach(days => {
        if (days < 1) timeBuckets['أقل من يوم']++;
        else if (days < 3) timeBuckets['1-3 أيام']++;
        else if (days < 7) timeBuckets['3-7 أيام']++;
        else timeBuckets['أكثر من 7 أيام']++;
    });
    
    const topPriority = Object.entries(analysis.priority).sort((a, b) => b[1] - a[1])[0];
    const priorityMap = { 'critical': 'حرجة', 'high': 'عالية', 'medium': 'متوسطة', 'low': 'منخفضة' };
    
    content.innerHTML = `
        <div style="text-align: center; margin-bottom: 2rem;">
            <h2 style="color: #0A4D68; margin-bottom: 0.5rem; font-family: 'Tajawal', sans-serif; font-size: 1.8rem;">
                🔥 ${escapeHtml(analysis.subject)}
            </h2>
            <p style="color: #64748B; font-size: 1rem;">تحليل تفصيلي للمشكلة</p>
        </div>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 2rem;">
            <div style="background: linear-gradient(135deg, #0A4D68, #088395); padding: 1.5rem; border-radius: 15px; color: white; text-align: center;">
                <div style="font-size: 2rem; font-weight: bold; margin-bottom: 0.5rem;">${analysis.totalTickets.toLocaleString('en-US')}</div>
                <div style="opacity: 0.9;">إجمالي التذاكر</div>
            </div>
            
            <div style="background: linear-gradient(135deg, #10B981, #059669); padding: 1.5rem; border-radius: 15px; color: white; text-align: center;">
                <div style="font-size: 2rem; font-weight: bold; margin-bottom: 0.5rem;">${analysis.closureRate.toFixed(1)}%</div>
                <div style="opacity: 0.9;">معدل الإغلاق</div>
            </div>
            
            <div style="background: linear-gradient(135deg, #F59E0B, #D97706); padding: 1.5rem; border-radius: 15px; color: white; text-align: center;">
                <div style="font-size: 2rem; font-weight: bold; margin-bottom: 0.5rem;">${analysis.avgResolutionTime > 0 ? analysis.avgResolutionTime.toFixed(1) : 'N/A'}</div>
                <div style="opacity: 0.9;">متوسط الحل (يوم)</div>
            </div>
            
            <div style="background: linear-gradient(135deg, #EF4444, #DC2626); padding: 1.5rem; border-radius: 15px; color: white; text-align: center;">
                <div style="font-size: 1.5rem; font-weight: bold; margin-bottom: 0.5rem;">${topPriority ? priorityMap[topPriority[0]] || topPriority[0] : 'N/A'}</div>
                <div style="opacity: 0.9;">الأولوية الأكثر</div>
            </div>
        </div>
        
        ${analysis.resolutionTimes.length > 0 ? `
        <div style="background: #F8FAFC; padding: 1.5rem; border-radius: 15px; margin-bottom: 2rem;">
            <h3 style="color: #0A4D68; margin-bottom: 1rem; font-family: 'Tajawal', sans-serif;">📊 توزيع زمن الحل</h3>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem;">
                ${Object.entries(timeBuckets).map(([label, count]) => {
                    const percent = analysis.resolutionTimes.length > 0 ? ((count / analysis.resolutionTimes.length) * 100).toFixed(1) : 0;
                    return `
                        <div style="text-align: center; padding: 1rem; background: white; border-radius: 10px;">
                            <div style="font-size: 1.5rem; font-weight: bold; color: #0A4D68; margin-bottom: 0.5rem;">${count}</div>
                            <div style="font-size: 0.85rem; color: #64748B; margin-bottom: 0.5rem;">${label}</div>
                            <div style="font-size: 0.9rem; color: #F59E0B; font-weight: 600;">${percent}%</div>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
        ` : ''}
        
        <div style="margin-bottom: 2rem;">
            <h3 style="color: #0A4D68; margin-bottom: 1rem; font-family: 'Tajawal', sans-serif;">💡 التوصيات الذكية</h3>
            <div style="display: flex; flex-direction: column; gap: 1rem;">
                ${analysis.recommendations.map(rec => `
                    <div style="background: ${rec.type === 'success' ? '#F0FDF4' : rec.type === 'warning' ? '#FFFBEB' : rec.type === 'danger' ? '#FEF2F2' : '#F0F9FF'}; 
                                border-right: 4px solid ${rec.type === 'success' ? '#10B981' : rec.type === 'warning' ? '#F59E0B' : rec.type === 'danger' ? '#EF4444' : '#3B82F6'}; 
                                padding: 1rem 1.5rem; border-radius: 10px;">
                        <div style="display: flex; align-items: start; gap: 1rem;">
                            <span style="font-size: 1.5rem;">${rec.icon}</span>
                            <div style="flex: 1;">
                                <div style="font-weight: 600; color: #1E293B; margin-bottom: 0.25rem;">${rec.title}</div>
                                <div style="color: #64748B; font-size: 0.95rem;">${rec.text}</div>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
        
        <div>
            <h3 style="color: #0A4D68; margin-bottom: 1rem; font-family: 'Tajawal', sans-serif;">📝 أمثلة من التذاكر</h3>
            <div style="overflow-x: auto;">
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #F8FAFC;">
                            <th style="padding: 0.75rem; text-align: right; border-bottom: 2px solid #E2E8F0; color: #475569;">رقم التذكرة</th>
                            <th style="padding: 0.75rem; text-align: right; border-bottom: 2px solid #E2E8F0; color: #475569;">الحالة</th>
                            <th style="padding: 0.75rem; text-align: right; border-bottom: 2px solid #E2E8F0; color: #475569;">الأولوية</th>
                            <th style="padding: 0.75rem; text-align: right; border-bottom: 2px solid #E2E8F0; color: #475569;">الفريق</th>
                            <th style="padding: 0.75rem; text-align: right; border-bottom: 2px solid #E2E8F0; color: #475569;">تاريخ الإنشاء</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${analysis.examples.map((ticket, i) => `
                            <tr style="border-bottom: 1px solid #E2E8F0; ${i % 2 === 0 ? 'background: #FAFAFA;' : ''}">
                                <td style="padding: 0.75rem;">${escapeHtml(String(ticket.id))}</td>
                                <td style="padding: 0.75rem;"><span class="badge badge-${ticket.status.toLowerCase() === 'closed' || ticket.status.toLowerCase() === 'solved' ? 'success' : 'warning'}">${escapeHtml(String(ticket.status))}</span></td>
                                <td style="padding: 0.75rem;">${escapeHtml(String(ticket.priority))}</td>
                                <td style="padding: 0.75rem;">${escapeHtml(String(ticket.team).substring(0, 30))}</td>
                                <td style="padding: 0.75rem;">${escapeHtml(String(ticket.created).split('T')[0])}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeIssueModal() {
    const modal = document.getElementById('issueModal');
    modal.style.opacity = '0';
    
    setTimeout(() => {
        modal.style.display = 'none';
        modal.style.opacity = '1';
        document.body.style.overflow = 'auto';
    }, 300);
}

function generateInsights(stats) {
    const insightsContainer = document.getElementById('insights');
    if (!insightsContainer) return;
    
    const insights = [];
    const closed = (stats.byStatus['closed'] || 0) + (stats.byStatus['solved'] || 0);
    const closedRate = stats.total > 0 ? ((closed / stats.total) * 100).toFixed(1) : 0;
    
    // Closure Rate Insights
    if (closedRate >= 95) {
        insights.push({ type: 'success', icon: '✅', message: `معدل الإغلاق ممتاز: ${closedRate}%` });
    } else if (closedRate >= 90) {
        insights.push({ type: 'success', icon: '✅', message: `معدل الإغلاق ممتاز: ${closedRate}%` });
    } else if (closedRate >= 75) {
        insights.push({ type: 'warning', icon: '⚠️', message: `معدل الإغلاق جيد: ${closedRate}% - يمكن تحسينه لـ 90%+` });
    } else if (closedRate >= 60) {
        insights.push({ type: 'warning', icon: '📊', message: `معدل الإغلاق متوسط: ${closedRate}% - يحتاج متابعة` });
    } else {
        insights.push({ type: 'danger', icon: '🚨', message: `معدل الإغلاق منخفض: ${closedRate}% - يتطلب إجراءات فورية` });
    }
    
    // Resolution Speed Insights
    if (stats.avgResolutionTime) {
        if (stats.avgResolutionTime <= 2) {
            insights.push({ type: 'success', icon: '⚡', message: `سرعة حل استثنائية: ${stats.avgResolutionTime.toFixed(1)} يوم فقط` });
        } else if (stats.avgResolutionTime <= 3) {
            insights.push({ type: 'success', icon: '⚡', message: `سرعة حل ممتازة: ${stats.avgResolutionTime.toFixed(1)} يوم` });
        } else if (stats.avgResolutionTime <= 5) {
            insights.push({ type: 'info', icon: '⏱️', message: `سرعة حل جيدة: ${stats.avgResolutionTime.toFixed(1)} يوم - يمكن تحسينها` });
        } else if (stats.avgResolutionTime <= 7) {
            insights.push({ type: 'warning', icon: '⚠️', message: `سرعة حل متوسطة: ${stats.avgResolutionTime.toFixed(1)} يوم - راجع العمليات` });
        } else {
            insights.push({ type: 'danger', icon: '🐌', message: `سرعة حل بطيئة: ${stats.avgResolutionTime.toFixed(1)} يوم - تحتاج تحسين عاجل` });
        }
    }
    
    // Fast Resolution Insights
    const fastTickets = stats.resolutionTimes.filter(t => t <= 3).length;
    const fastRate = stats.resolutionTimes.length > 0 ? ((fastTickets / stats.resolutionTimes.length) * 100).toFixed(1) : 0;
    
    if (fastRate >= 80) {
        insights.push({ type: 'success', icon: '🚀', message: `${fastRate}% من التذاكر تُحل خلال 3 أيام - أداء رائع!` });
    } else if (fastRate >= 60) {
        insights.push({ type: 'success', icon: '✨', message: `${fastRate}% من التذاكر تُحل خلال 3 أيام` });
    } else if (fastRate >= 40) {
        insights.push({ type: 'info', icon: '📈', message: `${fastRate}% من التذاكر تُحل خلال 3 أيام - هدف: 70%+` });
    }
    
    // SLA Compliance Insights
    const totalSLA = stats.slaCompliance.withinSLA + stats.slaCompliance.exceededSLA;
    const slaRate = totalSLA > 0 ? ((stats.slaCompliance.withinSLA / totalSLA) * 100).toFixed(1) : 0;
    
    if (totalSLA > 0) {
        if (slaRate >= 95) {
            insights.push({ type: 'success', icon: '🎯', message: `التزام بـ SLA: ${slaRate}% - امتياز!` });
        } else if (slaRate >= 85) {
            insights.push({ type: 'success', icon: '✅', message: `التزام بـ SLA: ${slaRate}% - ممتاز` });
        } else if (slaRate >= 70) {
            insights.push({ type: 'warning', icon: '⚠️', message: `التزام بـ SLA: ${slaRate}% - جيد لكن يحتاج تحسين` });
        } else if (slaRate >= 50) {
            insights.push({ type: 'danger', icon: '📊', message: `التزام بـ SLA: ${slaRate}% - دون المستوى المطلوب` });
        } else {
            insights.push({ type: 'danger', icon: '🚨', message: `التزام بـ SLA: ${slaRate}% - خطير! يحتاج تدخل فوري` });
        }
    }
    
    // Priority Distribution Insights
    const criticalCount = stats.byPriority['critical'] || 0;
    const highCount = stats.byPriority['high'] || 0;
    const urgentTotal = criticalCount + highCount;
    const urgentRate = stats.total > 0 ? ((urgentTotal / stats.total) * 100).toFixed(1) : 0;
    
    if (urgentRate >= 30) {
        insights.push({ type: 'danger', icon: '🔥', message: `${urgentRate}% تذاكر عاجلة - حمل مرتفع جداً!` });
    } else if (urgentRate >= 20) {
        insights.push({ type: 'warning', icon: '⚡', message: `${urgentRate}% تذاكر عاجلة - راقب الحمل` });
    } else if (urgentRate >= 10) {
        insights.push({ type: 'info', icon: '📌', message: `${urgentRate}% تذاكر عاجلة - معدل طبيعي` });
    }
    
    // Open Tickets Insights
    const openCount = (stats.byStatus['open'] || 0) + (stats.byStatus['opened'] || 0) + (stats.byStatus['pending'] || 0);
    const openRate = stats.total > 0 ? ((openCount / stats.total) * 100).toFixed(1) : 0;
    
    if (openRate <= 5) {
        insights.push({ type: 'success', icon: '💎', message: `${openRate}% تذاكر مفتوحة فقط - كفاءة عالية!` });
    } else if (openRate <= 10) {
        insights.push({ type: 'success', icon: '✨', message: `${openRate}% تذاكر مفتوحة - أداء جيد` });
    } else if (openRate <= 20) {
        insights.push({ type: 'info', icon: '📊', message: `${openRate}% تذاكر مفتوحة - ضمن المعدل` });
    } else if (openRate <= 30) {
        insights.push({ type: 'warning', icon: '⚠️', message: `${openRate}% تذاكر مفتوحة - تحتاج متابعة` });
    } else {
        insights.push({ type: 'danger', icon: '🚨', message: `${openRate}% تذاكر مفتوحة - تراكم خطير!` });
    }
    
    // Team Performance Insights
    const teams = Object.keys(stats.byTeam);
    if (teams.length > 0) {
        const topTeam = Object.entries(stats.byTeam).sort((a, b) => b[1] - a[1])[0];
        const topTeamRate = stats.total > 0 ? ((topTeam[1] / stats.total) * 100).toFixed(1) : 0;
        
        if (topTeamRate >= 40) {
            insights.push({ type: 'warning', icon: '⚖️', message: `فريق ${topTeam[0]} يتحمل ${topTeamRate}% من الحمل - توزيع غير متوازن` });
        } else if (teams.length === 1) {
            insights.push({ type: 'info', icon: '👥', message: `فريق واحد يتعامل مع جميع التذاكر` });
        } else if (teams.length >= 5) {
            insights.push({ type: 'success', icon: '🎯', message: `${teams.length} فريق - توزيع جيد للمهام` });
        }
    }
    
    // Slow Resolution Insights
    const slowTickets = stats.resolutionTimes.filter(t => t > 7).length;
    const slowRate = stats.resolutionTimes.length > 0 ? ((slowTickets / stats.resolutionTimes.length) * 100).toFixed(1) : 0;
    
    if (slowRate >= 30) {
        insights.push({ type: 'danger', icon: '🐢', message: `${slowRate}% تذاكر تأخذ أكثر من أسبوع - راجع العمليات` });
    } else if (slowRate >= 20) {
        insights.push({ type: 'warning', icon: '⏰', message: `${slowRate}% تذاكر تأخذ أكثر من أسبوع` });
    }
    
    insightsContainer.innerHTML = insights.map(insight => `
        <div class="insight insight-${insight.type}">
            <span style="font-size: 1.5rem; margin-left: 0.5rem;">${insight.icon}</span>
            <span>${insight.message}</span>
        </div>
    `).join('');
}

function switchView(view) {
    currentView = view;
    
    const allBtn = document.getElementById('viewAllBtn');
    const individualBtn = document.getElementById('viewIndividualBtn');
    
    if (view === 'all') {
        allBtn?.classList.add('active');
        allBtn?.classList.remove('btn-secondary');
        individualBtn?.classList.remove('active');
        individualBtn?.classList.add('btn-secondary');
        
        document.getElementById('fileTabs').style.display = 'none';
        processData(allData);
        
        const titleEl = document.getElementById('topIssuesTitle');
        if (titleEl) titleEl.textContent = 'أكثر المشاكل تكراراً (جميع الملفات)';
        
    } else {
        allBtn?.classList.remove('active');
        allBtn?.classList.add('btn-secondary');
        individualBtn?.classList.add('active');
        individualBtn?.classList.remove('btn-secondary');
        
        createFileTabs();
        document.getElementById('fileTabs').style.display = 'flex';
        
        currentFileIndex = 0;
        showFileData(0);
    }
}

function createFileTabs() {
    const tabsContainer = document.getElementById('fileTabs');
    if (!tabsContainer) return;
    
    tabsContainer.innerHTML = '';
    const fileNames = Object.keys(fileDataMap);
    
    const tabsWrapper = document.createElement('div');
    tabsWrapper.style.cssText = `
        display: flex;
        gap: 0.75rem;
        overflow-x: auto;
        padding: 0.5rem;
        flex-wrap: wrap;
    `;
    
    fileNames.forEach((fileName, index) => {
        const tab = document.createElement('button');
        tab.className = 'file-tab';
        tab.textContent = fileName;
        
        if (index === currentFileIndex) tab.classList.add('active');
        tab.onclick = () => showFileData(index);
        
        tabsWrapper.appendChild(tab);
    });
    
    tabsContainer.appendChild(tabsWrapper);
}

function showFileData(index) {
    currentFileIndex = index;
    const fileName = Object.keys(fileDataMap)[index];
    const fileInfo = fileDataMap[fileName];
    
    document.querySelectorAll('.file-tab').forEach((tab, i) => {
        if (i === index) tab.classList.add('active');
        else tab.classList.remove('active');
    });
    
    processData(fileInfo.data);
    
    const titleEl = document.getElementById('topIssuesTitle');
    if (titleEl) titleEl.textContent = `أكثر المشاكل تكراراً (${fileName})`;
}

function toggleViewModeSelector(show) {
    if (DOM.viewModeSelector) {
        DOM.viewModeSelector.style.display = show ? 'flex' : 'none';
    }
}

function zoomChart(chartId, title) {
    const modal = document.getElementById('chartModal');
    const modalTitle = document.getElementById('modalChartTitle');
    const modalCanvas = document.getElementById('modalChart');
    
    const originalChart = charts[chartId];
    if (!originalChart) return;
    
    if (modalTitle) modalTitle.textContent = title;
    
    const config = {
        type: originalChart.config.type,
        data: JSON.parse(JSON.stringify(originalChart.config.data)),
        options: JSON.parse(JSON.stringify(originalChart.config.options))
    };
    
    if (window.modalChartInstance) window.modalChartInstance.destroy();
    window.modalChartInstance = new Chart(modalCanvas, config);
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeChartModal() {
    const modal = document.getElementById('chartModal');
    
    if (window.modalChartInstance) {
        window.modalChartInstance.destroy();
        window.modalChartInstance = null;
    }
    
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const chartModal = document.getElementById('chartModal');
        const issueModal = document.getElementById('issueModal');
        
        if (chartModal && chartModal.style.display === 'block') closeChartModal();
        if (issueModal && issueModal.style.display === 'block') closeIssueModal();
    }
});

document.getElementById('chartModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'chartModal') closeChartModal();
});

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function escapeHtml(text) {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return String(text).replace(/[&<>"']/g, m => map[m]);
}

function formatDateLabel(dateString) {
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' });
    } catch (e) {
        return dateString;
    }
}

function formatMonthLabel(monthString) {
    try {
        const [year, month] = monthString.split('-');
        const date = new Date(year, parseInt(month) - 1);
        return date.toLocaleDateString('ar-SA', { year: 'numeric', month: 'short' });
    } catch (e) {
        return monthString;
    }
}

function sortAndLimitData(data, limit) {
    return Object.fromEntries(
        Object.entries(data).sort((a, b) => b[1] - a[1]).slice(0, limit)
    );
}

function showAlert(type, message) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    
    const colors = {
        success: 'rgba(16, 185, 129, 0.15)',
        danger: 'rgba(239, 68, 68, 0.15)',
        warning: 'rgba(245, 158, 11, 0.15)',
        info: 'rgba(59, 130, 246, 0.15)'
    };
    
    const borderColors = {
        success: '#10B981',
        danger: '#EF4444',
        warning: '#F59E0B',
        info: '#3B82F6'
    };
    
    const textColors = {
        success: '#065F46',
        danger: '#991B1B',
        warning: '#92400E',
        info: '#1E40AF'
    };
    
    alertDiv.style.cssText = `
        position: fixed; top: 20px; right: 20px; 
        min-width: 250px; max-width: 400px;
        padding: 0.75rem 1.25rem;
        background: ${colors[type]};
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        color: ${textColors[type]};
        border: 2px solid ${borderColors[type]};
        border-radius: 12px; 
        box-shadow: 0 8px 32px rgba(0,0,0,0.1);
        z-index: 10000; 
        animation: slideIn 0.3s ease; 
        font-family: 'IBM Plex Sans Arabic';
        font-size: 0.95rem;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 0.5rem;
    `;
    
    const icon = type === 'success' ? '✅' : type === 'danger' ? '❌' : type === 'warning' ? '⚠️' : 'ℹ️';
    alertDiv.innerHTML = `<span style="font-size: 1.2rem;">${icon}</span><span>${message}</span>`;
    
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => alertDiv.remove(), 300);
    }, 3500);
}

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function scrollToDashboard() {
    setTimeout(() => {
        DOM.dashboard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 300);
}

console.log('✅ App.js v5.0 - Ready!');

// ==================== FILTER FUNCTIONS ====================

function toggleFilters() {
    const panel = document.getElementById('filtersPanel');
    const btn = document.getElementById('filterToggleBtn');
    
    if (panel.style.display === 'none' || !panel.style.display) {
        panel.style.display = 'grid';
        btn.style.background = 'linear-gradient(135deg, #EC4899, #8B5CF6)';
        populateTeamFilter();
    } else {
        panel.style.display = 'none';
        btn.style.background = 'linear-gradient(135deg, #8B5CF6, #EC4899)';
    }
}

function populateTeamFilter() {
    const teamSelect = document.getElementById('filterTeam');
    const teams = new Set();
    
    allData.forEach(ticket => {
        const team = ticket['Main Team'] || ticket.main_team;
        if (team) teams.add(String(team).trim());
    });
    
    teamSelect.innerHTML = '<option value="">الكل</option>';
    Array.from(teams).sort().forEach(team => {
        const option = document.createElement('option');
        option.value = team;
        option.textContent = team;
        teamSelect.appendChild(option);
    });
}

function applyFilters() {
    const dateFrom = document.getElementById('filterDateFrom').value;
    const dateTo = document.getElementById('filterDateTo').value;
    const status = document.getElementById('filterStatus').value.toLowerCase();
    const priority = document.getElementById('filterPriority').value.toLowerCase();
    const team = document.getElementById('filterTeam').value;
    
    filteredData = allData.filter(ticket => {
        if (dateFrom || dateTo) {
            const ticketDate = new Date(ticket['Created At'] || ticket['Created On']);
            if (isNaN(ticketDate.getTime())) return false;
            
            if (dateFrom && ticketDate < new Date(dateFrom)) return false;
            if (dateTo && ticketDate > new Date(dateTo + 'T23:59:59')) return false;
        }
        
        if (status) {
            const ticketStatus = (ticket.Status || ticket.status || '').toLowerCase();
            if (ticketStatus !== status) return false;
        }
        
        if (priority) {
            const ticketPriority = (ticket.Priority || ticket.priority || '').toLowerCase();
            if (ticketPriority !== priority) return false;
        }
        
        if (team) {
            const ticketTeam = (ticket['Main Team'] || ticket.main_team || '').trim();
            if (ticketTeam !== team) return false;
        }
        
        return true;
    });
    
    filtersActive = true;
    
    const statsDiv = document.getElementById('filterStats');
    statsDiv.style.display = 'block';
    statsDiv.innerHTML = `✅ تم تطبيق الفلتر: ${filteredData.length.toLocaleString('en-US')} من ${allData.length.toLocaleString('en-US')} تذكرة`;
    
    processData(filteredData);
    
    showAlert('success', `فلتر مطبق: ${filteredData.length} تذكرة`);
}

function clearFilters() {
    document.getElementById('filterDateFrom').value = '';
    document.getElementById('filterDateTo').value = '';
    document.getElementById('filterStatus').value = '';
    document.getElementById('filterPriority').value = '';
    document.getElementById('filterTeam').value = '';
    
    filtersActive = false;
    filteredData = [];
    
    const statsDiv = document.getElementById('filterStats');
    statsDiv.style.display = 'none';
    
    processData(allData);
    
    showAlert('info', 'تم مسح الفلتر');
}

async function loadDemoData() {
    const subjects = ['مشكلة في الطابعة', 'إعادة تعيين كلمة المرور', 'بطء الشبكة', 'صلاحية البريد', 'خطأ في تسجيل الدخول', 'تحديث النظام'];
    const teams = ['IT Support', 'Network', 'Applications', 'Security'];
    const slaHours = { Critical: 8, High: 24, Medium: 72, Low: 120 };
    const priorities = ['Critical', 'High', 'High', 'Medium', 'Medium', 'Medium', 'Low', 'Low'];

    const pick = list => list[Math.floor(Math.random() * list.length)];
    const format = date => date.toISOString().slice(0, 16).replace('T', ' ');
    const hour = 60 * 60 * 1000;

    const tickets = Array.from({ length: 400 }, (_, i) => {
        const priority = pick(priorities);
        const created = new Date(Date.now() - (15 + Math.random() * 350) * 24 * hour);
        const solved = new Date(created.getTime() + Math.random() * slaHours[priority] * 1.25 * hour);
        const isOpen = Math.random() < 0.1;

        return {
            'TicketID': 'DEMO-' + (i + 1),
            'Subject': pick(subjects),
            'Status': isOpen ? 'Open' : 'Closed',
            'Priority': priority,
            'Main Team': pick(teams),
            'Created At': format(created),
            'Solved At': isOpen ? null : format(solved),
            'SLA TimeStamp': format(new Date(created.getTime() + slaHours[priority] * hour))
        };
    });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(tickets), 'Demo');
    const content = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });

    uploadedFiles = [];
    fileDataMap = {};
    processFiles([new File([content], 'demo-data.xlsx')]);
    await analyzeData();
}
