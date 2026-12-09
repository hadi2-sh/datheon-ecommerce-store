const BASE = import.meta.env.VITE_API_URL || 'https://fakestoreapi.com';

export async function fetchProducts(signal) {
  const res = await fetch(`${BASE}/products`, { signal });
  if (!res.ok) throw new Error(`Store API responded with ${res.status}`);
  return res.json();
}
