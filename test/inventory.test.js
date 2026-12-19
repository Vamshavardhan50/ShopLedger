const test = require('node:test');
const assert = require('node:assert').strict;
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

function product(stock, reserved = 0) {
  return { id: 1, sku: 'A1', name: 'Rice', hsn: '1006', price: 50, stock, reserved };
}

function line({ id, sku, name, hsn, price }, qty) {
  return { id, sku, name, hsn, price, qty };
}

test('allows exactly the remaining sellable quantity', () => {
  const p = product(5, 2);
  assert.equal(inventory.check([p], [line(p, 3)]).ok, true);
});

test('rejects excess across repeated product lines', () => {
  const p = product(5, 2);
  assert.equal(inventory.check([p], [line(p, 2), line(p, 2)]).ok, false);
});

test('cancellation restores each item exactly once', () => {
  const a = product(5, 2);
  const b = { ...product(4), id: 2, sku: 'B2', name: 'Dal', hsn: '0713' };
  const order = { id: 7, status: 'completed', items: [line(a, 3), line(b, 2)] };
  const db = { products: [a, b], orders: [order] };
  inventory.reserve(db.products, order.items);
  assert.deepEqual([a.stock, b.stock], [2, 2]);
  assert.equal(orders.cancel(db, order.id).ok, true);
  assert.deepEqual([a.stock, b.stock, a.reserved], [5, 4, 2]);
  assert.equal(orders.cancel(db, order.id).ok, false);
  assert.deepEqual([a.stock, b.stock, a.reserved], [5, 4, 2]);
});

test('allows the last unit', () => {
  const p = product(1);
  assert.equal(inventory.check([p], [line(p, 1)]).ok, true);
});

test('rejects two when one is sellable', () => {
  const p = product(1);
  assert.equal(inventory.check([p], [line(p, 2)]).ok, false);
});

test('CURRENT BEHAVIOUR: check accepts zero', () => {
  const p = product(1);
  assert.equal(inventory.check([p], [line(p, 0)]).ok, true);
});

test('allows one with three of four held', () => {
  const p = product(4, 3);
  assert.equal(inventory.getSellableStock(p), 1);
  assert.equal(inventory.check([p], [line(p, 1)]).ok, true);
  assert.equal(inventory.check([p], [line(p, 2)]).ok, false);
});

test('pending cancellation restores stock and preserves holds', () => {
  const p = product(6, 2);
  const order = { id: 42, status: 'pending', items: [line(p, 3)] };
  const db = { products: [p], orders: [order] };
  const counts = () => ({ stock: p.stock, reserved: p.reserved });

  assert.deepEqual(counts(), { stock: 6, reserved: 2 });
  inventory.reserve(db.products, order.items);
  assert.deepEqual(counts(), { stock: 3, reserved: 2 });
  assert.equal(orders.cancel(db, order.id).ok, true);
  assert.equal(order.status, 'cancelled');
  assert.deepEqual(counts(), { stock: 6, reserved: 2 });
});
