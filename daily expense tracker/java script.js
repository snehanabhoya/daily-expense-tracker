const KEY = 'dailyExpenseTracker_v1';

let expenses = [];

try {
    expenses = JSON.parse(localStorage.getItem(KEY) || '[]');

    if (!Array.isArray(expenses)) {
        expenses = [];
    }
} catch (error) {
    expenses = [];
}

const $ = id => document.getElementById(id);

function localDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function money(amount) {
    return '₹' + Number(amount).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[c]);
}

function save() {
    localStorage.setItem(KEY, JSON.stringify(expenses));
    render();
}

function render() {

    const today = localDate(new Date());
    const month = today.slice(0, 7);

    const total = arr =>
        arr.reduce((sum, e) => sum + Number(e.amount), 0);

    $('todayTotal').textContent = money(
        total(expenses.filter(e => e.date === today))
    );

    $('monthTotal').textContent = money(
        total(expenses.filter(e => e.date.startsWith(month)))
    );

    $('allTotal').textContent = money(total(expenses));

    const months = [...new Set(
        expenses.map(e => e.date.slice(0, 7))
    )].sort().reverse();

    const mf = $('monthFilter');
    const old = mf.value;

    mf.innerHTML =
        '<option value="all">All Dates</option>' +
        months.map(m => {
            const label = new Date(m + '-01T00:00:00')
                .toLocaleDateString('en-IN', {
                    month: 'long',
                    year: 'numeric'
                });

            return `<option value="${m}">${label}</option>`;
        }).join('');

    if (months.includes(old)) {
        mf.value = old;
    }

    const q = $('search').value.trim().toLowerCase();
    const cat = $('categoryFilter').value;
    const selectedMonth = mf.value;

    const shown = expenses.filter(e =>
        (!q ||
            e.title.toLowerCase().includes(q) ||
            e.category.toLowerCase().includes(q)) &&
        (cat === 'all' || e.category === cat) &&
        (selectedMonth === 'all' ||
            e.date.startsWith(selectedMonth))
    ).sort((a, b) =>
        b.date.localeCompare(a.date) || b.id - a.id
    );

    $('expenseRows').innerHTML = shown.map(e => `
        <tr>
            <td>${escapeHtml(e.title)}</td>
            <td>${escapeHtml(e.category)}</td>
            <td>${escapeHtml(e.date)}</td>
            <td><strong>${money(e.amount)}</strong></td>
            <td>
                <button class="delete" data-id="${Number(e.id)}">
                    Delete
                </button>
            </td>
        </tr>
    `).join('');

    $('empty').style.display = shown.length ? 'none' : 'block';
}

// Set today's date
$('date').value = localDate(new Date());

// Add expense
$('expenseForm').addEventListener('submit', e => {

    e.preventDefault();

    const title = $('title').value.trim();
    const amount = Number($('amount').value);
    const date = $('date').value;

    if (!title || !Number.isFinite(amount) || amount <= 0 || !date) {
        alert('Please enter valid expense details.');
        return;
    }

    expenses.push({
        id: Date.now() + Math.floor(Math.random() * 1000),
        title,
        amount,
        category: $('category').value,
        date
    });

    save();

    $('expenseForm').reset();
    $('date').value = localDate(new Date());
    $('category').value = 'Food';
    $('title').focus();
});

// Delete expense
$('expenseRows').addEventListener('click', e => {

    const btn = e.target.closest('button[data-id]');

    if (!btn) return;

    const id = Number(btn.dataset.id);

    if (confirm('Delete this expense?')) {
        expenses = expenses.filter(x => x.id !== id);
        save();
    }
});

// Search and filters
['search', 'monthFilter', 'categoryFilter'].forEach(id => {
    $(id).addEventListener(
        id === 'search' ? 'input' : 'change',
        render
    );
});

// Initial display
render();