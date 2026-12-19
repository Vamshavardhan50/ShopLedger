# ShopLedger

Express POS with inventory, Khata credit accounts and printable GST invoices. This export contains fictional records. Use only sample data on a trusted local machine. There is no user authentication. Invoice GST and coupon totals can differ from checkout. Do not use for real billing.

## Run locally

With Node.js 22 or newer, run npm install, then npm start and open http://localhost:3000. Run node --test for the inventory suite. The app writes to data/db.json. The optional export endpoint is disabled by default.

## Verify the inventory fix

Rice starts at four physical units with three held. Sell one, cancel it and check that physical stock returns to four. A second cancellation must leave stock unchanged. See docs/architecture.svg for the order flow.

## Browser demo

[Open ShopLedger on GitHub Pages](https://vamshavardhan50.github.io/ShopLedger/)

The docs folder contains a static adaptation of the checkout and reporting routes. Each browser keeps its own fictional records in local storage. The demo has no shared server database. Use the Express app above for the server implementation.
