# Abhignana Business Lab — feasibility engine
The public GitHub Pages launch page is in `docs/business-lab.html`; it displays the proposed ₹99 one-assessment price and a free illustrative sample. Checkout is intentionally unavailable until a merchant payment route is configured and verified. There is no client-side payment bypass.

The reusable `feasibility.mjs` module implements a deterministic, assumption-based screening. Execute `node business-lab/feasibility.test.mjs` to test it.

For checkout activation, use a server-side endpoint (such as an Edge Function) that accepts a new order, verifies the merchant's authenticated transaction and confirmed amount/currency/product, and creates a unique, expiring entitlement. The calculation endpoint must authenticate and atomically redeem that entitlement; failed payments must grant no access. Never trust a browser-supplied success status, payment screenshot or local storage flag. Store merchant secrets only on the backend. Do not collect payment until an end-to-end payment, report recovery, duplicate-payment and refund/support flow has been tested. Once live, publish privacy, refund and contact details.

For local developer testing, run `python3 -m http.server 8000` from the repository root, then open `http://localhost:8000/business-lab/preview.html`. The preview is outside `docs/` and is not published by GitHub Pages.
