var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function order(items, coupon) {
  return { items: items, coupon: coupon || '' };
}

function item(id, name, price, qty, hsn, gstRate) {
  return { id: id, name: name, sku: 'SKU-' + id, price: price, qty: qty, hsn: hsn, gstRate: gstRate };
}

test('CURRENT BEHAVIOUR: #1001 invoice preserves 5% and 12% GST without a coupon', function () {
  var current = order([
    item(1, 'Rice', 640, 1, '1006', 5),
    item(6, 'Ghee', 450, 1, '0405', 12)
  ]);
  var invoiceTotals = invoice.computeInvoiceFigures(current);
  var billedTotals = pricing.computeTotals(current.items, current.coupon);

  assert.deepStrictEqual(
    { subtotal: invoiceTotals.subtotal, discount: invoiceTotals.discount, tax: invoiceTotals.tax, cgst: invoiceTotals.cgst, sgst: invoiceTotals.sgst, total: invoiceTotals.total },
    { subtotal: 1090, discount: 0, tax: 86, cgst: 43, sgst: 43, total: 1176 }
  );
  assert.deepStrictEqual(invoiceTotals.rows.map(function (row) { return [row.gstPercent, row.lineTax]; }), [[5, 32], [12, 54]]);
  assert.deepStrictEqual(
    { discount: billedTotals.discount, tax: billedTotals.tax, cgst: billedTotals.cgst, sgst: billedTotals.sgst, total: billedTotals.total },
    { discount: 0, tax: 86, cgst: 43, sgst: 43, total: 1176 }
  );
});

test('CURRENT BEHAVIOUR: #1002 SAVE10 invoice matches checkout after its discount', function () {
  var current = order([
    item(1, 'Rice', 640, 1, '1006', 5),
    item(4, 'Sunflower Oil', 190, 2, '1512', 5)
  ], 'SAVE10');
  var invoiceTotals = invoice.computeInvoiceFigures(current);
  var billedTotals = pricing.computeTotals(current.items, current.coupon);

  assert.deepStrictEqual(
    { subtotal: invoiceTotals.subtotal, discount: invoiceTotals.discount, tax: invoiceTotals.tax, cgst: invoiceTotals.cgst, sgst: invoiceTotals.sgst, total: invoiceTotals.total },
    { subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9 }
  );
  assert.deepStrictEqual(
    { discount: billedTotals.discount, tax: billedTotals.tax, cgst: billedTotals.cgst, sgst: billedTotals.sgst, total: billedTotals.total },
    { discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9 }
  );
});

test('CURRENT BEHAVIOUR: #1004 SAVE10 invoice matches the 150 discount cap at checkout', function () {
  var current = order([
    item(5, 'Groundnut Oil', 1120, 2, '1508', 5)
  ], 'SAVE10');
  var invoiceTotals = invoice.computeInvoiceFigures(current);
  var billedTotals = pricing.computeTotals(current.items, current.coupon);

  assert.deepStrictEqual(
    { subtotal: invoiceTotals.subtotal, discount: invoiceTotals.discount, tax: invoiceTotals.tax, cgst: invoiceTotals.cgst, sgst: invoiceTotals.sgst, total: invoiceTotals.total },
    { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 }
  );
  assert.deepStrictEqual(
    { discount: billedTotals.discount, tax: billedTotals.tax, cgst: billedTotals.cgst, sgst: billedTotals.sgst, total: billedTotals.total },
    { discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 }
  );
});

test('CURRENT BEHAVIOUR: #1008 all-18% items match without a coupon', function () {
  var current = order([
    item(8, 'Tea', 140, 2, '0902', 18),
    item(9, 'Coffee', 310, 2, '0901', 18)
  ]);
  var invoiceTotals = invoice.computeInvoiceFigures(current);
  var billedTotals = pricing.computeTotals(current.items, current.coupon);

  assert.deepStrictEqual(
    { subtotal: invoiceTotals.subtotal, discount: invoiceTotals.discount, tax: invoiceTotals.tax, cgst: invoiceTotals.cgst, sgst: invoiceTotals.sgst, total: invoiceTotals.total },
    { subtotal: 900, discount: 0, tax: 162, cgst: 81, sgst: 81, total: 1062 }
  );
  assert.deepStrictEqual(
    { discount: billedTotals.discount, tax: billedTotals.tax, cgst: billedTotals.cgst, sgst: billedTotals.sgst, total: billedTotals.total },
    { discount: 0, tax: 162, cgst: 81, sgst: 81, total: 1062 }
  );
});

test('invoice matches checkout for #1004 using the HSN slab and capped SAVE10 discount', function () {
  var current = order([
    item(5, 'Groundnut Oil', 1120, 2, '1508')
  ], 'SAVE10');
  var invoiceTotals = invoice.computeInvoiceFigures(current);
  var billedTotals = pricing.computeTotals(current.items, current.coupon);

  assert.deepStrictEqual(
    { subtotal: invoiceTotals.subtotal, discount: invoiceTotals.discount, tax: invoiceTotals.tax, cgst: invoiceTotals.cgst, sgst: invoiceTotals.sgst, total: invoiceTotals.total },
    { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 }
  );
  assert.deepStrictEqual(invoiceTotals.rows.map(function (row) { return [row.gstPercent, row.lineTax]; }), [[5, 104.5]]);
  assert.deepStrictEqual(
    { subtotal: billedTotals.subtotal, discount: billedTotals.discount, tax: billedTotals.tax, cgst: billedTotals.cgst, sgst: billedTotals.sgst, total: billedTotals.total },
    { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 }
  );
});
