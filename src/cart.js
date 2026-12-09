// Pure cart logic. All money is handled in integer cents to avoid float errors (0.1 + 0.2 !== 0.3).
export const toCents = (price) => Math.round(price * 100);
export const formatMoney = (cents) => `$${(cents / 100).toFixed(2)}`;
export const itemCount = (items) => items.reduce((n, i) => n + i.qty, 0);
export const MAX_QTY = 99;

export function addItem(items, product) {
  if (items.some((i) => i.id === product.id)) return setQty(items, product.id, items.find((i) => i.id === product.id).qty + 1);
  const { id, title, price, image } = product;
  return [...items, { id, title, price, image, qty: 1 }];
}

export const removeItem = (items, id) => items.filter((i) => i.id !== id);

export function setQty(items, id, qty) {
  if (qty <= 0) return removeItem(items, id);
  return items.map((i) => (i.id === id ? { ...i, qty: Math.min(qty, MAX_QTY) } : i));
}

export function calcTotals(items, { taxRate = 0.08, freeShippingOver = 10000, shippingFlat = 599 } = {}) {
  const subtotal = items.reduce((sum, i) => sum + toCents(i.price) * i.qty, 0);
  const shipping = subtotal === 0 || subtotal >= freeShippingOver ? 0 : shippingFlat;
  const tax = Math.round(subtotal * taxRate);
  return { subtotal, shipping, tax, total: subtotal + shipping + tax };
}

// Defensive parse: localStorage content is untrusted input.
export function sanitizeCart(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.filter((i) => i && Number.isFinite(i.id) && Number.isFinite(i.price) && Number.isInteger(i.qty) && i.qty > 0)
    .map((i) => ({ ...i, qty: Math.min(i.qty, MAX_QTY) }));
}
