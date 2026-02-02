// Global Variables
let currentUser = null;
let strategies = [];
let profits = [];
let investors = [];
let performanceChart = null;
let investorChart = null;

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    initializeEventListeners();
    showScreen('loginScreen');
});

// Data Management
function loadData() {
    const savedStrategies = localStorage.getItem('strategies');
    const savedProfits = localStorage.getItem('profits');
    const savedInvestors = localStorage.getItem('investors');
    
    if (savedStrategies) strategies = JSON.parse(savedStrategies);
    if (savedProfits) profits = JSON.parse(savedProfits);
    if (savedInvestors) investors = JSON.parse(savedInvestors);
    
    // Add default admin if not exists
    const adminUsers = JSON.parse(localStorage.getItem('adminUsers') || '[]');
    if (adminUsers.length === 0) {
        adminUsers.push({ username: 'admin', password: 'admin123' });
        localStorage.setItem('adminUsers', JSON.stringify(adminUsers));
    }
}

function saveData() {
    localStorage.setItem('strategies', JSON.stringify(strategies));
    localStorage.setItem('profits', JSON.stringify(profits));
    localStorage.setItem('investors', JSON.stringify(investors));
}

// Event Listeners
function initializeEventListeners() {
    // Login Form
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    
    // Logout Buttons
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    document.getElementById('investorLogoutBtn').addEventListener('click', handleLogout);
    
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.dataset.section;
            showAdminSection(section);
        });
    });
    
    // Modal Controls
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            this.closest('.modal').classList.remove('show');
        });
    });
    
    // Window Click for Modals
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('show');
        }
    });
    
    // Admin Forms
    document.getElementById('addStrategyBtn').addEventListener('click', () => showModal('strategyModal'));
    document.getElementById('strategyForm').addEventListener('submit', handleStrategySubmit);
    
    document.getElementById('addProfitBtn').addEventListener('click', openProfitModal);
    document.getElementById('profitForm').addEventListener('submit', handleProfitSubmit);
    
    document.getElementById('addInvestorBtn').addEventListener('click', () => showModal('investorModal'));
    document.getElementById('investorForm').addEventListener('submit', handleInvestorSubmit);
    
    // Filters
    document.getElementById('performanceFilter').addEventListener('change', updatePerformanceChart);
    document.getElementById('strategyFilter').addEventListener('change', updatePerformanceChart);
    document.getElementById('investorTimeFilter').addEventListener('change', updateInvestorChart);
}

// Screen Management
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// Login/Logout
function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const userType = document.getElementById('userType').value;
    
    const errorElement = document.getElementById('loginError');
    errorElement.classList.remove('show');
    
    if (userType === 'admin') {
        const adminUsers = JSON.parse(localStorage.getItem('adminUsers') || '[]');
        const admin = adminUsers.find(u => u.username === username && u.password === password);
        
        if (admin) {
            currentUser = { username, type: 'admin' };
            document.getElementById('adminUsername').textContent = username;
            showScreen('adminDashboard');
            loadAdminDashboard();
        } else {
            errorElement.textContent = 'Invalid admin credentials';
            errorElement.classList.add('show');
        }
    } else {
        const investor = investors.find(i => i.username === username && i.password === password);
        
        if (investor) {
            currentUser = { username, type: 'investor', data: investor };
            document.getElementById('investorUsername').textContent = username;
            showScreen('investorDashboard');
            loadInvestorDashboard();
        } else {
            errorElement.textContent = 'Invalid investor credentials';
            errorElement.classList.add('show');
        }
    }
}

function handleLogout() {
    currentUser = null;
    document.getElementById('loginForm').reset();
    showScreen('loginScreen');
}

// Admin Dashboard Functions
function loadAdminDashboard() {
    updateOverviewStats();
    loadStrategiesTable();
    loadProfitsTable();
    loadInvestorsTable();
    updateStrategyFilter();
    updateProfitStrategyOptions();
    updateProfitInvestorOptions();
    updatePerformanceChart();
}

function showAdminSection(sectionId) {
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    document.getElementById(sectionId).classList.add('active');
    document.querySelector(`[data-section="${sectionId}"]`).classList.add('active');
    
    if (sectionId === 'performance') {
        updatePerformanceChart();
    }
}

function updateOverviewStats() {
    const totalStrategies = strategies.length;
    const totalProfit = profits.reduce((sum, profit) => sum + parseFloat(profit.amount), 0);
    const totalInvestors = investors.length;
    const avgReturn = totalStrategies > 0 ? (totalProfit / strategies.reduce((sum, s) => sum + parseFloat(s.capital), 0) * 100).toFixed(2) : 0;
    
    document.getElementById('totalStrategies').textContent = totalStrategies;
    document.getElementById('totalProfit').textContent = `$${totalProfit.toFixed(2)}`;
    document.getElementById('totalInvestors').textContent = totalInvestors;
    document.getElementById('avgReturn').textContent = `${avgReturn}%`;
}

// Strategy Management
function loadStrategiesTable() {
    const tbody = document.querySelector('#strategiesTable tbody');
    tbody.innerHTML = '';
    
    strategies.forEach(strategy => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${strategy.name}</td>
            <td>${strategy.description}</td>
            <td>$${parseFloat(strategy.capital).toFixed(2)}</td>
            <td>${new Date(strategy.createdDate).toLocaleDateString()}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-danger btn-sm" onclick="deleteStrategy('${strategy.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function handleStrategySubmit(e) {
    e.preventDefault();
    
    const strategy = {
        id: Date.now().toString(),
        name: document.getElementById('strategyName').value,
        description: document.getElementById('strategyDescription').value,
        capital: document.getElementById('strategyCapital').value,
        createdDate: new Date().toISOString()
    };
    
    strategies.push(strategy);
    saveData();
    loadStrategiesTable();
    updateOverviewStats();
    updateStrategyFilter();
    updateProfitStrategyOptions();
    
    document.getElementById('strategyForm').reset();
    document.getElementById('strategyModal').classList.remove('show');
    
    showSuccessMessage('Strategy added successfully!');
}

function deleteStrategy(id) {
    if (confirm('Are you sure you want to delete this strategy?')) {
        strategies = strategies.filter(s => s.id !== id);
        profits = profits.filter(p => p.strategyId !== id);
        saveData();
        loadStrategiesTable();
        loadProfitsTable();
        updateOverviewStats();
        updateStrategyFilter();
        updateProfitStrategyOptions();
        updatePerformanceChart();
    }
}

// Profit Management
function loadProfitsTable() {
    const tbody = document.querySelector('#profitsTable tbody');
    tbody.innerHTML = '';
    
    profits.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(profit => {
        const strategy = strategies.find(s => s.id === profit.strategyId);
        const investor = investors.find(i => i.id === profit.investorId);
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${new Date(profit.date).toLocaleDateString()}</td>
            <td>${strategy ? strategy.name : 'Unknown'}</td>
            <td>${investor ? investor.username : '-'}</td>
            <td>$${parseFloat(profit.amount).toFixed(2)}</td>
            <td>${profit.notes || '-'}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-danger btn-sm" onclick="deleteProfit('${profit.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function openProfitModal() {
    updateProfitStrategyOptions();
    updateProfitInvestorOptions();
    showModal('profitModal');
}

function updateProfitStrategyOptions() {
    const select = document.getElementById('profitStrategy');
    if (!select) return;

    const currentValue = select.value;
    select.innerHTML = '';

    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = strategies.length ? 'Select strategy' : 'No strategies available';
    placeholder.disabled = true;
    placeholder.selected = true;
    select.appendChild(placeholder);

    strategies.forEach(strategy => {
        const option = document.createElement('option');
        option.value = strategy.id;
        option.textContent = strategy.name;
        select.appendChild(option);
    });

    if (currentValue && strategies.some(s => s.id === currentValue)) {
        select.value = currentValue;
    }

    select.disabled = strategies.length === 0;
}

function updateProfitInvestorOptions() {
    const select = document.getElementById('profitInvestor');
    if (!select) return;

    const currentValue = select.value;
    select.innerHTML = '';

    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = investors.length ? 'Select investor' : 'No investors available';
    placeholder.disabled = true;
    placeholder.selected = true;
    select.appendChild(placeholder);

    investors.forEach(inv => {
        const option = document.createElement('option');
        option.value = inv.id;
        option.textContent = `${inv.username} (${inv.name})`;
        select.appendChild(option);
    });

    if (currentValue && investors.some(i => i.id === currentValue)) {
        select.value = currentValue;
    }

    select.disabled = investors.length === 0;
}

function handleProfitSubmit(e) {
    e.preventDefault();

    const strategyId = document.getElementById('profitStrategy').value;
    const investorId = document.getElementById('profitInvestor').value;

    if (!strategyId || !investorId) {
        return;
    }
    
    const profit = {
        id: Date.now().toString(),
        date: document.getElementById('profitDate').value,
        strategyId,
        investorId,
        amount: document.getElementById('profitAmount').value,
        notes: document.getElementById('profitNotes').value
    };
    
    profits.push(profit);
    saveData();
    loadProfitsTable();
    updateOverviewStats();
    updatePerformanceChart();
    
    document.getElementById('profitForm').reset();
    document.getElementById('profitModal').classList.remove('show');
    
    showSuccessMessage('Daily profit added successfully!');
}

function deleteProfit(id) {
    if (confirm('Are you sure you want to delete this profit record?')) {
        profits = profits.filter(p => p.id !== id);
        saveData();
        loadProfitsTable();
        updateOverviewStats();
        updatePerformanceChart();
    }
}

// Investor Management
function loadInvestorsTable() {
    const tbody = document.querySelector('#investorsTable tbody');
    tbody.innerHTML = '';
    
    investors.forEach(investor => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${investor.username}</td>
            <td>${investor.name}</td>
            <td>${investor.email}</td>
            <td>$${parseFloat(investor.capital).toFixed(2)}</td>
            <td>${new Date(investor.registrationDate).toLocaleDateString()}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-danger btn-sm" onclick="deleteInvestor('${investor.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function handleInvestorSubmit(e) {
    e.preventDefault();
    
    const investor = {
        id: Date.now().toString(),
        username: document.getElementById('investorUsernameInput').value,
        password: document.getElementById('investorPasswordInput').value,
        name: document.getElementById('investorNameInput').value,
        email: document.getElementById('investorEmailInput').value,
        capital: document.getElementById('investorInitialCapitalInput').value,
        registrationDate: new Date().toISOString()
    };
    
    investors.push(investor);
    saveData();
    loadInvestorsTable();
    updateOverviewStats();
    updateProfitInvestorOptions();
    
    document.getElementById('investorForm').reset();
    document.getElementById('investorModal').classList.remove('show');
    
    showSuccessMessage('Investor added successfully!');
}

function deleteInvestor(id) {
    if (confirm('Are you sure you want to delete this investor?')) {
        investors = investors.filter(i => i.id !== id);
        profits = profits.filter(p => p.investorId !== id);
        saveData();
        loadInvestorsTable();
        loadProfitsTable();
        updateOverviewStats();
        updateProfitInvestorOptions();
    }
}

// Performance Charts
function updateStrategyFilter() {
    const filter = document.getElementById('strategyFilter');
    filter.innerHTML = '<option value="all">All Strategies</option>';
    
    strategies.forEach(strategy => {
        const option = document.createElement('option');
        option.value = strategy.id;
        option.textContent = strategy.name;
        filter.appendChild(option);
    });
}

function updatePerformanceChart() {
    const filter = document.getElementById('performanceFilter').value;
    const strategyFilter = document.getElementById('strategyFilter').value;
    
    let filteredProfits = profits;
    
    if (strategyFilter !== 'all') {
        filteredProfits = profits.filter(p => p.strategyId === strategyFilter);
    }
    
    const chartData = aggregateProfitsByPeriod(filteredProfits, filter);
    
    const ctx = document.getElementById('performanceChart').getContext('2d');
    
    if (performanceChart) {
        performanceChart.destroy();
    }
    
    performanceChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: chartData.labels,
            datasets: [{
                label: 'Profit ($)',
                data: chartData.data,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toFixed(0);
                        }
                    }
                }
            }
        }
    });
    
    // Update period stats
    const totalPeriodProfit = chartData.data.reduce((sum, val) => sum + val, 0);
    const totalCapital = strategies.reduce((sum, s) => sum + parseFloat(s.capital), 0);
    const periodReturn = totalCapital > 0 ? (totalPeriodProfit / totalCapital * 100).toFixed(2) : 0;
    
    document.getElementById('periodProfit').textContent = `$${totalPeriodProfit.toFixed(2)}`;
    document.getElementById('periodReturn').textContent = `${periodReturn}%`;
}

function aggregateProfitsByPeriod(profits, period) {
    const grouped = {};
    
    profits.forEach(profit => {
        const date = new Date(profit.date);
        let key;
        
        switch(period) {
            case 'daily':
                key = date.toLocaleDateString();
                break;
            case 'weekly':
                const weekStart = new Date(date.setDate(date.getDate() - date.getDay()));
                key = `Week ${weekStart.toLocaleDateString()}`;
                break;
            case 'monthly':
                key = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
                break;
        }
        
        if (!grouped[key]) {
            grouped[key] = 0;
        }
        grouped[key] += parseFloat(profit.amount);
    });
    
    return {
        labels: Object.keys(grouped),
        data: Object.values(grouped)
    };
}

// Investor Dashboard Functions
function loadInvestorDashboard() {
    const investor = currentUser.data;
    
    // Update investor stats
    const investorProfits = calculateInvestorProfits(investor);
    const totalCapital = parseFloat(investor.capital);
    const totalProfit = investorProfits.totalProfit;
    const returnRate = totalCapital > 0 ? (totalProfit / totalCapital * 100).toFixed(2) : 0;
    
    document.getElementById('investorCapital').textContent = `$${totalCapital.toFixed(2)}`;
    document.getElementById('investorProfit').textContent = `$${totalProfit.toFixed(2)}`;
    document.getElementById('investorReturn').textContent = `${returnRate}%`;
    
    // Load transactions
    loadInvestorTransactions(investor);
    
    // Update chart
    updateInvestorChart();
}

function calculateInvestorProfits(investor) {
    const totalProfit = profits
        .filter(p => p.investorId === investor.id)
        .reduce((sum, profit) => sum + parseFloat(profit.amount), 0);
    
    return { totalProfit };
}

function loadInvestorTransactions(investor) {
    const tbody = document.querySelector('#transactionsTable tbody');
    tbody.innerHTML = '';
    
    // Add sample transactions
    const transactions = [
        {
            date: investor.registrationDate,
            type: 'Deposit',
            amount: investor.capital,
            description: 'Initial investment'
        }
    ];

    profits.filter(p => p.investorId === investor.id).forEach(profit => {
        const strategy = strategies.find(s => s.id === profit.strategyId);
        transactions.push({
            date: profit.date,
            type: 'Profit',
            amount: parseFloat(profit.amount).toFixed(2),
            description: strategy ? `Daily profit - ${strategy.name}` : 'Daily profit'
        });
    });
    
    transactions.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(transaction => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${new Date(transaction.date).toLocaleDateString()}</td>
            <td><span class="badge badge-${transaction.type === 'Deposit' ? 'success' : 'warning'}">${transaction.type}</span></td>
            <td>$${parseFloat(transaction.amount).toFixed(2)}</td>
            <td>${transaction.description}</td>
        `;
        tbody.appendChild(row);
    });
}

function updateInvestorChart() {
    const filter = document.getElementById('investorTimeFilter').value;

    const investor = currentUser?.data;
    if (!investor) return;

    const investorProfits = profits
        .filter(p => p.investorId === investor.id)
        .map(p => ({ ...p, amount: parseFloat(p.amount) }));

    const chartData = aggregateProfitsByPeriod(investorProfits, filter);
    
    const ctx = document.getElementById('investorChart').getContext('2d');
    
    if (investorChart) {
        investorChart.destroy();
    }

    const gradient = ctx.createLinearGradient(0, 0, 0, 320);
    gradient.addColorStop(0, 'rgba(34, 211, 238, 0.85)');
    gradient.addColorStop(0.55, 'rgba(124, 92, 255, 0.75)');
    gradient.addColorStop(1, 'rgba(124, 92, 255, 0.12)');
    
    investorChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: chartData.labels,
            datasets: [{
                label: 'Profit ($)',
                data: chartData.data,
                backgroundColor: gradient,
                borderColor: 'rgba(34, 211, 238, 0.65)',
                borderWidth: 1,
                borderRadius: 12,
                borderSkipped: false,
                hoverBackgroundColor: 'rgba(34, 211, 238, 0.95)',
                hoverBorderColor: 'rgba(255, 255, 255, 0.35)',
                barPercentage: 0.75,
                categoryPercentage: 0.72
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        color: 'rgba(255, 255, 255, 0.75)',
                        boxWidth: 10,
                        boxHeight: 10,
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(12, 18, 32, 0.92)',
                    titleColor: 'rgba(255, 255, 255, 0.92)',
                    bodyColor: 'rgba(255, 255, 255, 0.82)',
                    borderColor: 'rgba(255, 255, 255, 0.14)',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            const value = context.parsed?.y ?? 0;
                            return `Profit: $${Number(value).toFixed(2)}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.07)',
                        drawBorder: false
                    },
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.65)',
                        maxRotation: 0,
                        autoSkip: true
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.07)',
                        drawBorder: false
                    },
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.65)',
                        callback: function(value) {
                            return '$' + value.toFixed(0);
                        }
                    }
                }
            },
            animation: {
                duration: 700,
                easing: 'easeOutQuart'
            }
        }
    });
}

// Utility Functions
function showModal(modalId) {
    document.getElementById(modalId).classList.add('show');
    
    // Set today's date for profit form
    if (modalId === 'profitModal') {
        document.getElementById('profitDate').valueAsDate = new Date();
    }
}

function showSuccessMessage(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.textContent = message;
    
    const activeSection = document.querySelector('.content-section.active');
    activeSection.insertBefore(successDiv, activeSection.firstChild);
    
    setTimeout(() => {
        successDiv.remove();
    }, 3000);
}

// Set today's date as default for profit date input
document.addEventListener('DOMContentLoaded', function() {
    const profitDateInput = document.getElementById('profitDate');
    if (profitDateInput) {
        profitDateInput.valueAsDate = new Date();
    }
});
