# ShopLedger

## Stack

- Node.js application using Express and `body-parser`.
- Server entry point: `server.js`; persistent application data is JSON in `data/db.json`.
- Browser assets are served from `public/`.

## Module map

- `routes/customers.js` — customer listing and Khata settlement endpoints.
- `routes/orders.js` — order listing, creation, and cancellation endpoints.
- `routes/products.js` — product and active-coupon read endpoints.
- `routes/reports.js` — dashboard, GST reconciliation, pricing preview, and export endpoints.
- `lib/coupons.js` — coupon normalization, validation, calculation, and listing.
- `lib/dates.js` — date formatting, normalization, and fiscal-year helpers.
- `lib/inventory.js` — product lookup, sellable-stock checks, stock changes, and summaries.
- `lib/invoice.js` — invoice calculation and HTML rendering.
- `lib/ledger.js` — customer lookup, Khata charges and reversals, and settlements.
- `lib/orders.js` — order creation, lookup, cancellation, and filtering.
- `lib/pricing.js` — subtotals, coupon discounts, and order totals.
- `lib/reports.js` — dashboard and GST reconciliation calculations.
- `lib/store.js` — JSON database read, write, and audit-log append.
- `lib/tax.js` — GST rate lookup and CGST/SGST split.

## Commands

- Start the app: `npm start`
- Run tests: `node --test` (there are currently no test files; `npm test` is a failing placeholder).

## Rules

1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket

Invoice total and GST breakdown do not match what the customer was billed.

Allowed files: `lib/invoice.js`; use `lib/tax.js` only if truly needed.
