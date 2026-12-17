import { CONFIG } from './config.js';
import { fetchProducts } from './api.js';

// State aplikasi
let allProducts = [];

// Elemen DOM
const productGrid = document.getElementById('product-grid');
const loadingState = document.getElementById('loading-state');
const errorState = document.getElementById('error-state');
const emptyState = document.getElementById('empty-state');
const retryBtn = document.getElementById('retry-btn');
const resetFilterBtn = document.getElementById('reset-filter-btn');
const emptyResetBtn = document.getElementById('empty-reset-btn');

const searchInput = document.getElementById('search-input');
const categoryFilter = document.getElementById('category-filter');
const priceFilter = document.getElementById('price-filter');

const navToggle = document.getElementById('nav-toggle');
const navLinks = document.getElementById('nav-links');

/**
 * Format angka menjadi mata uang Rupiah (contoh: Rp22.000)
 */
function formatRupiah(amount) {
  return 'Rp' + Number(amount).toLocaleString('id-ID');
}

/**
 * Membuat URL WhatsApp dengan pesan ter-encode rapi
 */
function createWhatsAppUrl(product) {
  const formattedPrice = formatRupiah(product.price);
  const message = `Halo Kopi Kita, saya ingin memesan:\nNama Produk: ${product.name}\nHarga: ${formattedPrice}\n\nApakah produk ini tersedia?`;
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodedMessage}`;
}

/**
 * Mengatur visibilitas state UI (loading, error, empty, grid)
 */
function setViewState(state) {
  loadingState.classList.toggle('hidden', state !== 'loading');
  errorState.classList.toggle('hidden', state !== 'error');
  emptyState.classList.toggle('hidden', state !== 'empty');
  productGrid.classList.toggle('hidden', state !== 'data');
}

/**
 * Merender daftar produk ke dalam grid
 */
function renderProducts(products) {
  productGrid.innerHTML = '';

  if (products.length === 0) {
    setViewState('empty');
    return;
  }

  setViewState('data');

  const fragment = document.createDocumentFragment();

  products.forEach((product) => {
    const isAvailable = product.stock > 0;
    const card = document.createElement('article');
    card.className = 'product-card';

    const badgeClass = isAvailable ? 'available' : 'out-of-stock';
    const badgeText = isAvailable ? 'Tersedia' : 'Stok Habis';

    const actionButton = isAvailable
      ? `<a href="${createWhatsAppUrl(product)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Pesan via WhatsApp</a>`
      : `<button type="button" class="btn" disabled>Stok Habis</button>`;

    card.innerHTML = `
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <span class="stock-badge ${badgeClass}">${badgeText}</span>
      </div>
      <div class="product-body">
        <span class="product-category">${product.category}</span>
        <h3 class="product-title">${product.name}</h3>
        <p class="product-desc">${product.description}</p>
        <div class="product-footer">
          <span class="product-price">${formatRupiah(product.price)}</span>
          ${actionButton}
        </div>
      </div>
    `;

    fragment.appendChild(card);
  });

  productGrid.appendChild(fragment);
}

/**
 * Menyaring produk berdasarkan pencarian, kategori, dan rentang harga
 */
function applyFilters() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const selectedCategory = categoryFilter.value;
  const selectedPrice = priceFilter.value;

  const filtered = allProducts.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm);
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;

    let matchesPrice = true;
    if (selectedPrice === 'under-20k') {
      matchesPrice = product.price < 20000;
    } else if (selectedPrice === '20k-23k') {
      matchesPrice = product.price >= 20000 && product.price <= 23000;
    } else if (selectedPrice === 'above-23k') {
      matchesPrice = product.price > 23000;
    }

    return matchesSearch && matchesCategory && matchesPrice;
  });

  renderProducts(filtered);
}

/**
 * Mengatur ulang semua filter ke kondisi awal
 */
function resetFilters() {
  searchInput.value = '';
  categoryFilter.value = 'all';
  priceFilter.value = 'all';
  applyFilters();
}

/**
 * Memuat data produk dari API dan menangani state loading/error
 */
async function loadCatalog() {
  setViewState('loading');
  try {
    allProducts = await fetchProducts();
    applyFilters();
  } catch (error) {
    console.error('Error loading catalog:', error);
    setViewState('error');
  }
}

// Event Listeners
searchInput.addEventListener('input', applyFilters);
categoryFilter.addEventListener('change', applyFilters);
priceFilter.addEventListener('change', applyFilters);
retryBtn.addEventListener('click', loadCatalog);
resetFilterBtn.addEventListener('click', resetFilters);
emptyResetBtn.addEventListener('click', resetFilters);

// Toggle Navbar Mobile
navToggle.addEventListener('click', () => {
  const isExpanded = navLinks.classList.toggle('active');
  navToggle.setAttribute('aria-expanded', isExpanded);
});

// Tutup menu mobile saat link diklik
navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

// Inisialisasi aplikasi saat DOM siap
document.addEventListener('DOMContentLoaded', loadCatalog);
