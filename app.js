const STORAGE_KEY = 'budget-bloom-entries';

const seedEntries = [
  { id: crypto.randomUUID(), description: 'Gehalt', amount: 2650, type: 'income', account: 'bank', category: 'Arbeit' },
  { id: crypto.randomUUID(), description: 'Portemonnaie auffüllen', amount: 180, type: 'income', account: 'cash', category: 'Bargeld' },
  { id: crypto.randomUUID(), description: 'Miete', amount: 920, type: 'expense', account: 'bank', category: 'Wohnen' },
  { id: crypto.randomUUID(), description: 'Supermarkt', amount: 84.6, type: 'expense', account: 'cash', category: 'Lebensmittel' }
];

const form = document.getElementById('entryForm');
const transactionsList = document.getElementById('transactionsList');
const donutChart = document.getElementById('donutChart');
const totalBalance = document.getElementById('totalBalance');
const availableText = document.getElementById('availableText');
const cashBalance = document.getElementById('cashBalance');
const bankBalance = document.getElementById('bankBalance');
const expenseTotal = document.getElementById('expenseTotal');
const incomeTotal = document.getElementById('incomeTotal');
const expenseFooter = document.getElementById('expenseFooter');
const netTotal = document.getElementById('netTotal');
const savingsRate = document.getElementById('savingsRate');
const resetButton = document.getElementById('resetButton');

const euro = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });

let entries = loadEntries();
render();

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const newEntry = {
    id: crypto.randomUUID(),
    description: document.getElementById('description').value.trim(),
    amount: Number(document.getElementById('amount').value),
    type: document.getElementById('entryType').value,
    account: document.getElementById('accountType').value,
    category: document.getElementById('category').value.trim()
  };

  if (!newEntry.description || !newEntry.category || newEntry.amount <= 0) {
    return;
  }

  entries = [newEntry, ...entries];
  persistEntries();
  form.reset();
  render();
});

resetButton.addEventListener('click', () => {
  entries = [...seedEntries];
  persistEntries();
  render();
});

function loadEntries() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedEntries));
    return [...seedEntries];
  }

  try {
    return JSON.parse(stored);
  } catch {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedEntries));
    return [...seedEntries];
  }
}

function persistEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function render() {
  const totals = entries.reduce((acc, entry) => {
    const sign = entry.type === 'income' ? 1 : -1;
    acc.total += sign * entry.amount;

    if (entry.type === 'income') {
      acc.income += entry.amount;
    } else {
      acc.expense += entry.amount;
    }

    if (entry.account === 'cash') {
      acc.cash += sign * entry.amount;
    } else {
      acc.bank += sign * entry.amount;
    }

    return acc;
  }, { total: 0, income: 0, expense: 0, cash: 0, bank: 0 });

  updateSummary(totals);
  updateChart(totals);
  renderTransactions();
}

function updateSummary(totals) {
  totalBalance.textContent = euro.format(totals.total);
  availableText.textContent = `${euro.format(Math.max(totals.total, 0))} verfügbar`;
  cashBalance.textContent = euro.format(totals.cash);
  bankBalance.textContent = euro.format(totals.bank);
  expenseTotal.textContent = euro.format(totals.expense);
  incomeTotal.textContent = euro.format(totals.income);
  expenseFooter.textContent = euro.format(totals.expense);
  netTotal.textContent = euro.format(totals.total);

  const rate = totals.income > 0 ? Math.max(0, ((totals.total / totals.income) * 100)) : 0;
  savingsRate.textContent = `${Math.round(rate)}% Sparquote`;
}

function updateChart(totals) {
  const safeCash = Math.max(totals.cash, 0);
  const safeBank = Math.max(totals.bank, 0);
  const safeExpense = Math.max(totals.expense, 0);
  const grand = safeCash + safeBank + safeExpense || 1;

  const cashAngle = (safeCash / grand) * 360;
  const bankAngle = (safeBank / grand) * 360;
  const expenseAngle = 360 - cashAngle - bankAngle;

  donutChart.style.background = `conic-gradient(
    var(--cash) 0deg ${cashAngle}deg,
    var(--bank) ${cashAngle}deg ${cashAngle + bankAngle}deg,
    var(--spent) ${cashAngle + bankAngle}deg ${cashAngle + bankAngle + expenseAngle}deg
  )`;
}

function renderTransactions() {
  if (!entries.length) {
    transactionsList.innerHTML = '<div class="empty-state">Noch keine Einträge vorhanden.</div>';
    return;
  }

  transactionsList.innerHTML = entries.map((entry) => `
    <article class="transaction-item">
      <div class="transaction-main">
        <strong>${escapeHtml(entry.description)}</strong>
        <p class="meta-line">Kategorie: ${escapeHtml(entry.category)}</p>
        <div class="badge-row">
          <span class="badge ${entry.type}">${entry.type === 'income' ? 'Einnahme' : 'Ausgabe'}</span>
          <span class="badge ${entry.account}">${entry.account === 'cash' ? 'Bargeld' : 'Bankkonto'}</span>
        </div>
      </div>
      <div class="amount ${entry.type}">${entry.type === 'income' ? '+' : '-'}${euro.format(entry.amount)}</div>
    </article>
  `).join('');
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
