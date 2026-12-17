import { CONFIG } from './config.js';

/**
 * Mengambil data produk dari API (atau mock JSON lokal).
 * @returns {Promise<Array>} Daftar produk Kopi Kita
 */
export async function fetchProducts() {
  const response = await fetch(CONFIG.API_URL);

  if (!response.ok) {
    throw new Error(`Gagal memuat data (Status: ${response.status})`);
  }

  const data = await response.json();

  if (!Array.isArray(data)) {
    throw new Error('Format data produk tidak valid.');
  }

  return data;
}
