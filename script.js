// script.js
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the application
    initApp();
    
    // DOM Elements
    const balanceElement = document.getElementById('balance');
    const incomeElement = document.getElementById('money-plus');
    const expenseElement = document.getElementById('money-minus');
    const transactionForm = document.getElementById('transactionForm');
    const transactionsList = document.getElementById('transactionsList');
    const darkModeToggle = document.getElementById('darkModeToggle');
    const exportBtn = document.getElementById('exportBtn');
    const exportModal = document.getElementById('exportModal');
    const closeExportModal = document.getElementById('closeExportModal');
    const confirmExport = document.getElementById('confirmExport');
    const insightsBtn = document.getElementById('insightsBtn');
    const insightsSection = document.getElementById('insightsSection');
    const editBudgetBtn = document.getElementById('editBudgetBtn');
    const budgetModal = document.getElementById('budgetModal');
    const closeBudgetModal = document.getElementById('closeBudgetModal');
    const saveBudgetBtn = document.getElementById('saveBudgetBtn');
    const budgetFormContainer = document.getElementById('budgetFormContainer');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const chartTabs = document.querySelectorAll('.chart-tab');
    const financeChartCanvas = document.getElementById('financeChart');
    
    // Initialize variables
    let transactions = [];
    let currentFilter = 'all';
    let currentChart = 'expenses';
    let financeChart = null;
    
    // Initialize budgets
    let budgets = {
        food: 600,
        transport: 300,
        entertainment: 200,
        shopping: 500,
        rent: 1200,
        other: 300
    };
    
    // Initialize app
    function initApp() {
        // Check for dark mode preference
        if (localStorage.getItem('darkMode') === 'enabled') {
            document.body.classList.add('dark-mode');
            darkModeToggle.checked = true;
        }
        
        // Load transactions from localStorage
        const savedTransactions = localStorage.getItem('transactions');
        if (savedTransactions) {
            transactions = JSON.parse(savedTransactions);
        } else {
            // Load sample data if no transactions exist
            loadSampleData();
        }
        
        // Load budgets from localStorage
        const savedBudgets = localStorage.getItem('budgets');
        if (savedBudgets) {
            budgets = JSON.parse(savedBudgets);
        }
        
        // Set default date to today
        document.getElementById('transactionDate').valueAsDate = new Date();
        
        // Update UI
        updateSummary();
        updateTransactionList();
        updateBudgetDisplay();
        initializeChart();
        
        // Set up event listeners
        setupEventListeners();
    }
    
    // Set up event listeners
    function setupEventListeners() {
        // Dark mode toggle
        darkModeToggle.addEventListener('change', toggleDarkMode);
        
        // Transaction form submission
        transactionForm.addEventListener('submit', addTransaction);
        
        // Export functionality
        exportBtn.addEventListener('click', () => exportModal.style.display = 'flex');
        closeExportModal.addEventListener('click', () => exportModal.style.display = 'none');
        confirmExport.addEventListener('click', exportData);
        
        // Insights toggle
        insightsBtn.addEventListener('click', () => {
            insightsSection.style.display = insightsSection.style.display === 'none' ? 'block' : 'none';
        });
        
        // Budget modal
        editBudgetBtn.addEventListener('click', openBudgetModal);
        closeBudgetModal.addEventListener('click', () => budgetModal.style.display = 'none');
        saveBudgetBtn.addEventListener('click', saveBudgets);
        
        // Filter buttons
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                // Remove active class from all buttons
                filterButtons.forEach(btn => btn.classList.remove('active'));
                // Add active class to clicked button
                this.classList.add('active');
                // Update filter
                currentFilter = this.getAttribute('data-filter');
                updateTransactionList();
            });
        });
        
        // Chart tabs
        chartTabs.forEach(tab => {
            tab.addEventListener('click', function() {
                // Remove active class from all tabs
                chartTabs.forEach(t => t.classList.remove('active'));
                // Add active class to clicked tab
                this.classList.add('active');
                // Update chart
                currentChart = this.getAttribute('data-chart');
                updateChart();
            });
        });
        
        // Close modals when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target === exportModal) exportModal.style.display = 'none';
            if (e.target === budgetModal) budgetModal.style.display = 'none';
        });
    }
    
    // Load sample data for demo
    function loadSampleData() {
        const sampleTransactions = [
            { id: 1, type: 'income', category: 'Salary', description: 'Monthly Salary', amount: 4500, date: '2023-10-01' },
            { id: 2, type: 'expense', category: 'Rent', description: 'Monthly Rent', amount: -1200, date: '2023-10-03' },
            { id: 3, type: 'expense', category: 'Food', description: 'Weekly Groceries', amount: -85.50, date: '2023-10-05' },
            { id: 4, type: 'expense', category: 'Transport', description: 'Gas Refill', amount: -60, date: '2023-10-07' },
            { id: 5, type: 'expense', category: 'Entertainment', description: 'Movie Tickets', amount: -45, date: '2023-10-08' },
            { id: 6, type: 'income', category: 'Investments', description: 'Dividend Payment', amount: 150, date: '2023-10-10' },
            { id: 7, type: 'expense', category: 'Shopping', description: 'New Clothes', amount: -120, date: '2023-10-12' },
            { id: 8, type: 'expense', category: 'Food', description: 'Restaurant Dinner', amount: -65.25, date: '2023-10-15' },
            { id: 9, type: 'expense', category: 'Transport', description: 'Uber Rides', amount: -35, date: '2023-10-18' },
            { id: 10, type: 'income', category: 'Salary', description: 'Bonus Payment', amount: 750, date: '2023-10-20' },
            { id: 11, type: 'expense', category: 'Other', description: 'Gym Membership', amount: -50, date: '2023-10-22' },
            { id: 12, type: 'expense', category: 'Food', description: 'Weekend Groceries', amount: -95.75, date: '2023-10-25' }
        ];
        
        transactions = sampleTransactions;
        saveTransactions();
    }
    
    // Toggle dark mode
    function toggleDarkMode() {
        if (darkModeToggle.checked) {
            document.body.classList.add('dark-mode');
            localStorage.setItem('darkMode', 'enabled');
        } else {
            document.body.classList.remove('dark-mode');
            localStorage.setItem('darkMode', 'disabled');
        }
    }
    
    // Add new transaction
    function addTransaction(e) {
        e.preventDefault();
        
        const type = document.getElementById('transactionType').value;
        const category = document.getElementById('transactionCategory').value;
        const description = document.getElementById('transactionDescription').value.trim();
        const amountInput = document.getElementById('transactionAmount').value.trim();
        const date = document.getElementById('transactionDate').value;
        
        // Validate inputs
        if (!description || !amountInput || !date) {
            alert('Please fill in all fields');
            return;
        }
        
        const amount = parseFloat(amountInput);
        if (isNaN(amount) || amount <= 0) {
            alert('Please enter a valid amount');
            return;
        }
        
        // Create transaction object
        const transaction = {
            id: Date.now(), // Simple unique ID
            type: type,
            category: category,
            description: description,
            amount: type === 'income' ? amount : -amount,
            date: date
        };
        
        // Add to transactions array
        transactions.push(transaction);
        
        // Sort transactions by date (newest first)
        transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        // Save to localStorage
        saveTransactions();
        
        // Update UI
        updateSummary();
        updateTransactionList();
        updateChart();
        updateBudgetDisplay();
        updateInsights();
        
        // Reset form
        transactionForm.reset();
        document.getElementById('transactionDate').valueAsDate = new Date();
    }
    
    // Delete transaction
    function deleteTransaction(id) {
        transactions = transactions.filter(transaction => transaction.id !== id);
        saveTransactions();
        updateSummary();
        updateTransactionList();
        updateChart();
        updateBudgetDisplay();
    }
    
    // Update summary cards
    function updateSummary() {
        const amounts = transactions.map(transaction => transaction.amount);
        const total = amounts.reduce((acc, item) => acc + item, 0).toFixed(2);
        const income = amounts.filter(item => item > 0).reduce((acc, item) => acc + item, 0).toFixed(2);
        const expense = Math.abs(amounts.filter(item => item < 0).reduce((acc, item) => acc + item, 0)).toFixed(2);
        
        balanceElement.textContent = `$${total}`;
        incomeElement.textContent = `$${income}`;
        expenseElement.textContent = `$${expense}`;
    }
    
    // Update transaction list
    function updateTransactionList() {
        // Clear current list
        transactionsList.innerHTML = '';
        
        // Filter transactions based on current filter
        let filteredTransactions = transactions;
        
        if (currentFilter === 'income') {
            filteredTransactions = transactions.filter(t => t.amount > 0);
        } else if (currentFilter === 'expense') {
            filteredTransactions = transactions.filter(t => t.amount < 0);
        } else if (currentFilter !== 'all') {
            filteredTransactions = transactions.filter(t => t.category === currentFilter);
        }
        
        // Display transactions
        filteredTransactions.forEach(transaction => {
            const transactionItem = document.createElement('div');
            transactionItem.className = 'transaction-item';
            
            // Determine icon based on category
            const iconClass = getCategoryIcon(transaction.category);
            const iconColor = getCategoryColor(transaction.category);
            
            // Format date
            const dateObj = new Date(transaction.date);
            const formattedDate = dateObj.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric',
                year: 'numeric'
            });
            
            // Format amount
            const isIncome = transaction.amount > 0;
            const amountFormatted = Math.abs(transaction.amount).toFixed(2);
            
            transactionItem.innerHTML = `
                <div class="transaction-icon" style="background-color: ${iconColor}20; color: ${iconColor};">
                    <i class="fas ${iconClass}"></i>
                </div>
                <div class="transaction-details">
                    <div class="transaction-title">${transaction.description}</div>
                    <div class="transaction-meta">
                        <span>${transaction.category}</span>
                        <span>${formattedDate}</span>
                    </div>
                </div>
                <div class="transaction-amount ${isIncome ? 'income' : 'expense'}">
                    ${isIncome ? '+' : '-'}$${amountFormatted}
                </div>
                <button class="btn-icon" onclick="deleteTransaction(${transaction.id})">
                    <i class="fas fa-trash"></i>
                </button>
            `;
            
            transactionsList.appendChild(transactionItem);
        });
        
        // If no transactions, show message
        if (filteredTransactions.length === 0) {
            transactionsList.innerHTML = `
                <div style="text-align: center; padding: 40px; color: var(--gray-color);">
                    <i class="fas fa-receipt" style="font-size: 3rem; margin-bottom: 15px;"></i>
                    <p>No transactions found for the selected filter</p>
                </div>
            `;
        }
    }
    
    // Update budget display
    function updateBudgetDisplay() {
        // Calculate spent amounts per category
        const categorySpending = {};
        
        // Initialize with zero
        Object.keys(budgets).forEach(category => {
            categorySpending[category] = 0;
        });
        
        // Calculate actual spending from transactions
        transactions.forEach(transaction => {
            if (transaction.amount < 0) { // Only expenses
                const category = transaction.category.toLowerCase();
                if (categorySpending.hasOwnProperty(category)) {
                    categorySpending[category] += Math.abs(transaction.amount);
                } else if (categorySpending.hasOwnProperty('other')) {
                    categorySpending['other'] += Math.abs(transaction.amount);
                }
            }
        });
        
        // Update budget progress bars
        updateBudgetProgress('food', categorySpending.food || 0);
        updateBudgetProgress('transport', categorySpending.transport || 0);
        updateBudgetProgress('entertainment', categorySpending.entertainment || 0);
        updateBudgetProgress('shopping', categorySpending.shopping || 0);
        
        // Calculate total budget and spending
        const totalBudget = Object.values(budgets).reduce((sum, budget) => sum + budget, 0);
        const totalSpent = Object.values(categorySpending).reduce((sum, spent) => sum + spent, 0);
        const remaining = totalBudget - totalSpent;
        
        // Update total budget display
        const totalBudgetElement = document.querySelector('.budget-section h4 + div span:first-child');
        const remainingElement = document.querySelector('.budget-section h4 + div span:last-child');
        const totalProgressBar = document.querySelector('.budget-section .progress-bar:last-child .progress-fill');
        
        if (totalBudgetElement) {
            totalBudgetElement.textContent = `$${totalSpent.toFixed(0)} / $${totalBudget}`;
        }
        
        if (remainingElement) {
            remainingElement.textContent = `$${remaining.toFixed(0)} remaining`;
            remainingElement.style.color = remaining >= 0 ? '#0a7029' : '#c1121f';
        }
        
        if (totalProgressBar) {
            const percentage = Math.min((totalSpent / totalBudget) * 100, 100);
            totalProgressBar.style.width = `${percentage}%`;
            totalProgressBar.style.background = percentage > 90 ? 
                'linear-gradient(90deg, #ff9e00, #ff6b6b)' : 
                'linear-gradient(90deg, #4cc9f0, #4361ee)';
        }
    }
    
    // Update individual budget progress
    function updateBudgetProgress(category, spent) {
        const budget = budgets[category] || 0;
        const percentage = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
        
        // Find the progress fill element for this category
        const progressFill = document.querySelector(`.progress-fill.${category}`);
        if (progressFill) {
            progressFill.style.width = `${percentage}%`;
        }
        
        // Update the amount display
        const amountElement = document.querySelector(`.budget-item:has(.progress-fill.${category}) .budget-header span:last-child`);
        if (amountElement) {
            amountElement.textContent = `$${spent.toFixed(0)} / $${budget}`;
        }
    }
    
    // Initialize chart
    function initializeChart() {
        const ctx = financeChartCanvas.getContext('2d');
        
        // Chart data for expenses by category
        const expenseData = getExpenseDataByCategory();
        const labels = Object.keys(expenseData);
        const data = Object.values(expenseData);
        
        financeChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: [
                        '#ff6b6b', '#4cc9f0', '#7209b7', '#ff9e00', 
                        '#4361ee', '#06d6a0', '#ffd166', '#ef476f'
                    ],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            padding: 20,
                            usePointStyle: true,
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.raw || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = Math.round((value / total) * 100);
                                return `${label}: $${value} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }
    
    // Update chart based on selected type
    function updateChart() {
        if (!financeChart) return;
        
        let labels, data, backgroundColor, chartType, title;
        
        if (currentChart === 'expenses') {
            const expenseData = getExpenseDataByCategory();
            labels = Object.keys(expenseData);
            data = Object.values(expenseData);
            backgroundColor = [
                '#ff6b6b', '#4cc9f0', '#7209b7', '#ff9e00', 
                '#4361ee', '#06d6a0', '#ffd166', '#ef476f'
            ];
            chartType = 'doughnut';
            title = 'Expenses by Category';
        } else if (currentChart === 'income') {
            const incomeData = getIncomeDataByCategory();
            labels = Object.keys(incomeData);
            data = Object.values(incomeData);
            backgroundColor = [
                '#06d6a0', '#4cc9f0', '#7209b7', '#4361ee'
            ];
            chartType = 'bar';
            title = 'Income by Category';
        } else {
            // Balance trend - last 7 days
            const balanceData = getBalanceTrendData();
            labels = balanceData.dates;
            data = balanceData.balances;
            backgroundColor = '#4361ee';
            chartType = 'line';
            title = 'Balance Trend (Last 7 Days)';
        }
        
        // Update chart
        financeChart.data.labels = labels;
        financeChart.data.datasets[0].data = data;
        financeChart.data.datasets[0].backgroundColor = Array.isArray(backgroundColor) ? 
            backgroundColor : backgroundColor;
        financeChart.data.datasets[0].borderColor = Array.isArray(backgroundColor) ? 
            backgroundColor.map(color => color.replace('0.8', '1')) : backgroundColor;
        financeChart.config.type = chartType;
        financeChart.options.plugins.title = {
            display: true,
            text: title,
            font: {
                size: 16
            }
        };
        
        financeChart.update();
    }
    
    // Get expense data by category for chart
    function getExpenseDataByCategory() {
        const expenseData = {};
        
        transactions.forEach(transaction => {
            if (transaction.amount < 0) {
                const category = transaction.category;
                const amount = Math.abs(transaction.amount);
                
                if (expenseData[category]) {
                    expenseData[category] += amount;
                } else {
                    expenseData[category] = amount;
                }
            }
        });
        
        return expenseData;
    }
    
    // Get income data by category for chart
    function getIncomeDataByCategory() {
        const incomeData = {};
        
        transactions.forEach(transaction => {
            if (transaction.amount > 0) {
                const category = transaction.category;
                const amount = transaction.amount;
                
                if (incomeData[category]) {
                    incomeData[category] += amount;
                } else {
                    incomeData[category] = amount;
                }
            }
        });
        
        return incomeData;
    }
    
    // Get balance trend data for last 7 days
    function getBalanceTrendData() {
        const dates = [];
        const balances = [];
        
        // Generate last 7 days
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateString = date.toISOString().split('T')[0];
            
            // Format for display
            const displayDate = date.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric'
            });
            
            dates.push(displayDate);
            
            // Calculate balance up to this date
            const balanceUpToDate = transactions
                .filter(t => t.date <= dateString)
                .reduce((sum, t) => sum + t.amount, 0);
            
            balances.push(balanceUpToDate);
        }
        
        return { dates, balances };
    }
    
    // Open budget modal
    function openBudgetModal() {
        // Clear existing form
        budgetFormContainer.innerHTML = '';
        
        // Create form for each budget category
        Object.keys(budgets).forEach(category => {
            const formattedCategory = category.charAt(0).toUpperCase() + category.slice(1);
            const budgetValue = budgets[category];
            
            const budgetField = document.createElement('div');
            budgetField.className = 'form-group';
            budgetField.innerHTML = `
                <label for="budget-${category}">${formattedCategory} Budget</label>
                <input type="number" id="budget-${category}" value="${budgetValue}" step="10">
            `;
            
            budgetFormContainer.appendChild(budgetField);
        });
        
        // Show modal
        budgetModal.style.display = 'flex';
    }
    
    // Save budgets
    function saveBudgets() {
        // Get all budget inputs
        const budgetInputs = budgetFormContainer.querySelectorAll('input[type="number"]');
        
        // Update budgets object
        budgetInputs.forEach(input => {
            const category = input.id.replace('budget-', '');
            const value = parseFloat(input.value) || 0;
            budgets[category] = value;
        });
        
        // Save to localStorage
        localStorage.setItem('budgets', JSON.stringify(budgets));
        
        // Update UI
        updateBudgetDisplay();
        
        // Close modal
        budgetModal.style.display = 'none';
        
        // Show confirmation
        alert('Budgets updated successfully!');
    }
    
    // Update financial insights
    function updateInsights() {
        // This function would generate dynamic insights based on user's financial data
        // For now, we'll keep static insights
    }
    
    // Export data
    function exportData() {
        const exportType = document.getElementById('exportType').value;
        const exportRange = document.getElementById('exportRange').value;
        
        // Filter transactions based on range
        let filteredTransactions = transactions;
        
        if (exportRange !== 'all') {
            const now = new Date();
            let startDate;
            
            if (exportRange === 'month') {
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            } else if (exportRange === 'quarter') {
                const quarter = Math.floor(now.getMonth() / 3);
                startDate = new Date(now.getFullYear(), quarter * 3, 1);
            } else if (exportRange === 'year') {
                startDate = new Date(now.getFullYear(), 0, 1);
            }
            
            filteredTransactions = transactions.filter(t => new Date(t.date) >= startDate);
        }
        
        if (exportType === 'csv') {
            exportToCSV(filteredTransactions);
        } else if (exportType === 'json') {
            exportToJSON(filteredTransactions);
        } else {
            // For PDF, we'll simulate with a message
            alert('PDF export would be implemented with a library like jsPDF');
        }
        
        // Close modal
        exportModal.style.display = 'none';
    }
    
    // Export to CSV
    function exportToCSV(transactions) {
        if (transactions.length === 0) {
            alert('No transactions to export');
            return;
        }
        
        // Create CSV content
        let csvContent = 'Date,Description,Category,Type,Amount\n';
        
        transactions.forEach(transaction => {
            const date = transaction.date;
            const description = transaction.description;
            const category = transaction.category;
            const type = transaction.amount > 0 ? 'Income' : 'Expense';
            const amount = Math.abs(transaction.amount).toFixed(2);
            
            csvContent += `${date},"${description}",${category},${type},${amount}\n`;
        });
        
        // Create download link
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `pocket-cfo-export-${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    
    // Export to JSON
    function exportToJSON(transactions) {
        if (transactions.length === 0) {
            alert('No transactions to export');
            return;
        }
        
        const dataStr = JSON.stringify(transactions, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `pocket-cfo-export-${new Date().toISOString().split('T')[0]}.json`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    
    // Helper function to get category icon
    function getCategoryIcon(category) {
        const icons = {
            'Food': 'fa-utensils',
            'Transport': 'fa-car',
            'Shopping': 'fa-shopping-bag',
            'Entertainment': 'fa-film',
            'Rent': 'fa-home',
            'Salary': 'fa-money-check',
            'Investments': 'fa-chart-line',
            'Other': 'fa-receipt'
        };
        
        return icons[category] || 'fa-receipt';
    }
    
    // Helper function to get category color
    function getCategoryColor(category) {
        const colors = {
            'Food': '#ff6b6b',
            'Transport': '#4cc9f0',
            'Shopping': '#7209b7',
            'Entertainment': '#ff9e00',
            'Rent': '#4361ee',
            'Salary': '#06d6a0',
            'Investments': '#ffd166',
            'Other': '#ef476f'
        };
        
        return colors[category] || '#8d99ae';
    }
    
    // Save transactions to localStorage
    function saveTransactions() {
        localStorage.setItem('transactions', JSON.stringify(transactions));
    }
    
    // Make deleteTransaction function available globally
    window.deleteTransaction = deleteTransaction;
});