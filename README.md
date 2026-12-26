# Kredza — Digital Lending Marketplace

Pure HTML, CSS, and JavaScript web application for **Kredza** featuring loans, credit cards, partner onboarding, live pincode lookup, and a built-in CRM Admin Panel.

## Key Features
- **Dedicated Multi-Page Loan Flows** (`Personal Loan` & `Business Loan`):
  Hero mobile entry → `apply-details.html` → `apply-otp.html` → `apply-profile.html` (live India Post Pincode API City/State auto-fill) → `bank-offers.html` → `pricing.html` (₹999 Dedicated Loan Agent) → `payment-gateway.html` → `payment-success.html` (WhatsApp Channel CTA) / `payment-failed.html` (Try Again).
- **Lead Generation Detail Pages:** Home Loan, Mortgage Loan (LAP), Machinery Loan, Balance Transfer, and Become Our Partner (comparison tables, EMI + amortization calculators, eligibility, fees, documents, FAQs).
- **Credit Cards Marketplace (`credit-cards.html`):** Bank & category filters, side-by-side compare modal, and admin-managed direct apply links.
- **Admin CRM Panel (`admin.html`):** Persistent left sidebar, unified All Customers directory (card/table view, filters, notes, call/WhatsApp links, CSV export), applications, leads, partners, credit cards, bank offers, and settings.
- **Local Demo Data:** Uses `localStorage` so the entire site works statically on GitHub Pages with no backend required.

## Demo Admin Login
- **Email:** `admin@kredza.in`
- **Password:** `kredza123`

## Deployment (GitHub Pages)
Push this repository to GitHub, open **Settings → Pages**, and deploy from branch **`main`** / root **`/ (root)`**.
