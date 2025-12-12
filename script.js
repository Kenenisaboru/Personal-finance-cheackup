const balance = document.getElementById('balance');
const money_plus = document.getElementById('money-plus');
const money_minus = document.getElementById('money-minus');
const list = document.getElementById('list');
const form = document.getElementById('form');
const text = document.getElementById('text');
const amount = document.getElementById('amount');
const category = document.getElementById('category');
const dateInput = document.getElementById('date'); // NEW: Date input

const ctx = document.getElementById('expenseChart').getContext('2d');
let myChart;

const localStorageTransactions = JSON.parse(localStorage.getItem('transactions'));
let transactions = localStorage.getItem('transactions') !== null ? localStorageTransactions : [];

// 1. Add Transaction
function addTransaction(e) {
  e.preventDefault();

  if (text.value.trim() === '' || amount.value.trim() === '') {
    alert('Please add a text and amount');
  } else {
    // If no date selected, default to today
    const selectedDate = dateInput.value === '' ? new Date().toISOString().slice(0, 10) : dateInput.value;

    const transaction = {
      id: generateID(),
      text: text.value,
      amount: +amount.value,
      category: category.value,
      date: selectedDate // NEW: Store the date
    };

    transactions.push(transaction);

    // Sort transactions by date (Newest first)
    transactions.sort((a, b) => new Date(b.date) - new Date(a.date));

    init(); // Re-render everything
    updateLocalStorage();

    text.value = '';
    amount.value = '';
    dateInput.value = '';
  }
}

function generateID() {
  return Math.floor(Math.random() * 100000000);
}

// 2. Add Transaction to DOM
function addTransactionDOM(transaction) {
  const sign = transaction.amount < 0 ? '-' : '+';
  const item = document.createElement('li');

  item.classList.add(transaction.amount < 0 ? 'minus' : 'plus');

  // Format the date for display (e.g., "Mon, Nov 25")
  const dateObj = new Date(transaction.date);
  const dateString = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  // Complex HTML to show Title, Category, and Date
  item.innerHTML = `
    <div style="display:flex; flex-direction:column;">
        <span style="font-weight:bold;">${transaction.text}</span>
        <span class="meta-info">${transaction.category} • ${dateString}</span>
    </div>
    <span>${sign}${Math.abs(transaction.amount)}</span>
    <button class="delete-btn" onclick="removeTransaction(${transaction.id})">x</button>
  `;

  list.appendChild(item);
}

// 3. Update Balance, Income, Expense
function updateValues() {
  const amounts = transactions.map(transaction => transaction.amount);
  const total = amounts.reduce((acc, item) => (acc += item), 0).toFixed(2);
  const income = amounts.filter(item => item > 0).reduce((acc, item) => (acc += item), 0).toFixed(2);
  const expense = (amounts.filter(item => item < 0).reduce((acc, item) => (acc += item), 0) * -1).toFixed(2);

  balance.innerText = `$${total}`;
  money_plus.innerText = `+$${income}`;
  money_minus.innerText = `-$${expense}`;

  updateChart();
}

// 4. Remove Transaction
function removeTransaction(id) {
  transactions = transactions.filter(transaction => transaction.id !== id);
  updateLocalStorage();
  init();
}

function updateLocalStorage() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

// 5. Chart Logic
function updateChart() {
    const expenseTransactions = transactions.filter(t => t.amount < 0);
    const categoryTotals = {};
    
    expenseTransactions.forEach(t => {
        const cat = t.category;
        const amt = Math.abs(t.amount);
        if (categoryTotals[cat]) {
            categoryTotals[cat] += amt;
        } else {
            categoryTotals[cat] = amt;
        }
    });

    const labels = Object.keys(categoryTotals);
    const data = Object.values(categoryTotals);

    if (myChart) {
        myChart.destroy();
    }

    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: ['#e74c3c', '#3498db', '#f1c40f', '#9b59b6', '#e67e22', '#1abc9c'],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: { display: true, text: 'Expense Breakdown' },
                legend: { position: 'bottom' }
            }
        }
    });
}

// 6. Init: Ensure list is sorted on load
function init() {
  list.innerHTML = '';
  // Ensure we sort on load too, just in case
  transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
  transactions.forEach(addTransactionDOM);
  updateValues();
}

init();

form.addEventListener('submit', addTransaction);