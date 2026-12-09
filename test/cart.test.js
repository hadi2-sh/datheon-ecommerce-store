import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addItem, setQty, removeItem, calcTotals, sanitizeCart, formatMoney, itemCount } from '../src/cart.js';

const p = (id, price) => ({ id, title: `P${id}`, price, image: '' });

test('addItem adds then increments', () => {
  let c = addItem([], p(1, 10));
  c = addItem(c, p(1, 10));
  assert.equal(c.length, 1); assert.equal(c[0].qty, 2); assert.equal(itemCount(c), 2);
});
test('setQty updates, clamps and removes at zero', () => {
  const c = addItem([], p(1, 10));
  assert.equal(setQty(c, 1, 5)[0].qty, 5);
  assert.equal(setQty(c, 1, 500)[0].qty, 99);
  assert.deepEqual(setQty(c, 1, 0), []);
  assert.deepEqual(removeItem(c, 1), []);
});
test('totals: shipping, tax, free-shipping threshold, float safety', () => {
  const small = calcTotals([{ ...p(1, 19.99), qty: 2 }]);          // 3998 cents
  assert.deepEqual(small, { subtotal: 3998, shipping: 599, tax: 320, total: 4917 });
  assert.equal(calcTotals([{ ...p(1, 100), qty: 1 }]).shipping, 0); // free at $100
  assert.deepEqual(calcTotals([]), { subtotal: 0, shipping: 0, tax: 0, total: 0 });
  assert.equal(calcTotals([{ ...p(1, 0.1), qty: 3 }]).subtotal, 30);
});
test('sanitizeCart drops junk', () => {
  assert.deepEqual(sanitizeCart('x'), []);
  assert.equal(sanitizeCart([{ id: 1, price: 5, qty: 2 }, { id: 'a' }, null, { id: 2, price: 1, qty: -1 }]).length, 1);
});
test('formatMoney', () => assert.equal(formatMoney(4917), '$49.17'));
