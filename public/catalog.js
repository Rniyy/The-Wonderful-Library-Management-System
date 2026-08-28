'use strict';

/* -------------------- theme toggle -------------------- */
document.getElementById('theme-toggle').addEventListener('click', () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  if (isDark) {
    document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('theme', 'light');
  } else {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('theme', 'dark');
  }
});

const state = { books: [] };
const search = { query: '', category: '' };

const SPINE_COLORS = ['#BFA05A', '#C07158', '#5E8C74', '#7C93B8', '#9B84AC', '#C6975E'];
function spineColorFor(id, title) {
  const str = `${id}:${title}`;
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  return SPINE_COLORS[hash % SPINE_COLORS.length];
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = String(str);
  return div.innerHTML;
}

function renderStats() {
  document.getElementById('stat-total-books').textContent = state.books.length;
  const available = state.books.reduce((sum, b) => sum + (b.availableCopies > 0 ? 1 : 0), 0);
  document.getElementById('stat-available').textContent = available;
}

function populateCategoryFilter() {
  const categories = [...new Set(state.books.map((b) => b.category).filter(Boolean))].sort();
  const select = document.getElementById('filter-category');
  const previous = select.value;
  select.innerHTML =
    '<option value="">All categories</option>' +
    categories.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
  if (categories.includes(previous)) select.value = previous;
}

function renderCatalog() {
  const grid = document.getElementById('grid-catalog');
  const empty = document.getElementById('empty-catalog');
  const noResults = document.getElementById('no-results-catalog');

  const q = search.query.trim().toLowerCase();
  let filtered = q
    ? state.books.filter((b) => `${b.title} ${b.author}`.toLowerCase().includes(q))
    : state.books;
  if (search.category) {
    filtered = filtered.filter((b) => (b.category || '') === search.category);
  }

  grid.innerHTML = '';
  empty.hidden = state.books.length > 0;
  noResults.hidden = !(state.books.length > 0 && filtered.length === 0);

  filtered.forEach((book, i) => {
    const available = book.availableCopies;
    const total = book.totalCopies;
    const isReserved = available > 0 && book.holdCount > 0;
    const isFull = available === 0;

    let statusClass, statusLabel;
    if (isReserved) {
      statusClass = 'reserved';
      statusLabel = 'Reserved';
    } else if (isFull) {
      statusClass = 'issued';
      statusLabel = total > 1 ? 'All Issued' : 'Issued';
    } else {
      statusClass = 'available';
      statusLabel = total > 1 ? `${available}/${total} Available` : 'Available';
    }

    const card = document.createElement('article');
    card.className = 'index-card';
    card.style.animationDelay = `${Math.min(i, 12) * 35}ms`;
    card.innerHTML = `
      <span class="spine" style="background:${spineColorFor(book.id, book.title)}"></span>
      ${book.cover ? `<div class="card-cover"><img src="${book.cover}" alt="Cover of ${escapeHtml(book.title)}" /></div>` : ''}
      <p class="card-id">NO. ${String(book.id).padStart(4, '0')}</p>
      <h3>${escapeHtml(book.title)}</h3>
      <p class="card-sub">${escapeHtml(book.author || 'Unknown author')}</p>
      ${book.category ? `<span class="category-chip">${escapeHtml(book.category)}</span>` : ''}
      <span class="status-stamp ${statusClass}">${statusLabel}</span>
      ${book.holdCount > 0 ? `<p class="card-sub" style="margin-top:8px;">${book.holdCount} member${book.holdCount === 1 ? '' : 's'} waiting</p>` : ''}
      ${book.branchAvailability && book.branchAvailability.length > 1 ? `
        <div class="branch-breakdown">
          ${book.branchAvailability.map((b) => `
            <span class="branch-chip">${escapeHtml(b.branchName)}: ${b.available}/${b.total}</span>
          `).join('')}
        </div>
      ` : ''}
    `;
    grid.appendChild(card);
  });
}

document.getElementById('search-catalog').addEventListener('input', (e) => {
  search.query = e.target.value;
  renderCatalog();
});
document.getElementById('filter-category').addEventListener('change', (e) => {
  search.category = e.target.value;
  renderCatalog();
});

async function loadCatalog() {
  const res = await fetch('/api/catalog');
  state.books = await res.json();
  renderStats();
  populateCategoryFilter();
  renderCatalog();
}

loadCatalog();