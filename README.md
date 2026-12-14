# Queenzy's Kitchen

The website and web POS for **Queenzy's Kitchen**: a landing page, online ordering with Paystack (mobile money and card), and the staff POS (terminal, kitchen display, tables, pickup, reports, payments, menu, storefront and QR menus).

It is a single kitchen, not a multi-tenant product: there is no sign-up. The owner and staff accounts are created from the command line.

| Folder | What | Where it runs |


| --- | --- | --- |
| `/` (Next.js 16) | Landing page, customer ordering, staff POS | Vercel |
| `backend/` (Laravel 13) | API, payments, orders, kitchen, SQLite | cPanel |


## Run it locally

```bash
# 1. API
cd backend
composer install
cp .env.example .env && php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed          # local only: adds a sample menu and demo staff (password: "password")
php artisan serve                   # http://127.0.0.1:8000

# 2. Website + POS (new terminal, from the repo root)
cp .env.example .env.local          # set LARAVEL_API_URL=http://127.0.0.1:8000
npm install
npm run dev                         # http://localhost:3000
```

### Demo logins (local only)

`php artisan migrate --seed` creates these sample accounts in a **local** database. They are not on any live server, and real accounts come from `kitchen:install` / `kitchen:user` (see below). All three use the password `password`.

| Role | Email | Can open |
| --- | --- | --- |
| Owner | `owner@queenzy.test` | Everything. Manager PIN `1234` approves discounts and refunds. |
| Cashier | `cashier@queenzy.test` | Terminal, Kitchen, Tables, Pickup, Reports, QR menus. Needs the manager PIN for discounts and refunds. |
| Kitchen | `kitchen@queenzy.test` | Kitchen, Pickup, Tables. |

Managers see everything; waiters see Terminal, Kitchen, Tables, Pickup and QR menus.

## Create the real kitchen (production)

Never run the demo seeder in production. Instead:

```bash
cd backend
php artisan migrate --force
php artisan kitchen:install --owner-name="Queenzy" --owner-email=you@example.com   # asks for the password
php artisan kitchen:install --owner-email=you@example.com --owner-pin=4321          # set or change the manager PIN
php artisan kitchen:user "Efua" efua@example.com cashier                            # add staff: owner, manager, cashier, waiter, kitchen
```

Then sign in at `/login`. Add the rest of the team on the **Staff** page (owner and managers only): pick a role, generate a password, and share it. You can reset passwords and PINs, change roles, and deactivate people there, which also signs them out. Managers can only manage cashiers, waiters and kitchen staff. The `kitchen:user` command does the same from the terminal.

Then add the real menu on the **Menu** page, draw the floor on **Tables**, and brand the ordering page on **Storefront**.

## Configuration

Frontend variables are in `.env.example`; backend variables are in `backend/.env.example`. The landing page shows phone, WhatsApp, address, hours and Instagram from `KITCHEN_*` variables and hides any that are empty.

Payments use Paystack: see [docs/PAYSTACK.md](docs/PAYSTACK.md). Set `PAYMENTS_PROVIDER=paystack` and `PAYSTACK_SECRET_KEY` in `backend/.env`.

## Deploy

- **Website** (https://queenyskitchen.com): import the repo into Vercel (or pxxl), add the domain, and set `LARAVEL_API_URL=https://api.queenyskitchen.com` and `NEXT_PUBLIC_SITE_URL=https://queenyskitchen.com`. `www` redirects to the bare domain.
- **API** (https://api.queenyskitchen.com): the `backend/` folder is published as its own repo, Geeks-Global/queenzy-kitchen-api, and deployed from there. See [backend/deploy/README.md](backend/deploy/README.md) (cPanel, with optional deploy-on-push).
- **Pushing:** `./scripts/push-all.sh` pushes the website to both GitHub copies and publishes `backend/` to the API repo.

## Tests

```bash
cd backend && php artisan test          # API: payments, orders, kitchen, tables, staff commands
npm run lint && npx tsc --noEmit        # frontend
# end to end, against a running API and site (seeded database):
BASE_URL=http://localhost:3000 STAFF_EMAIL=cashier@queenzy.test OWNER_EMAIL=owner@queenzy.test node scripts/payment-gate.test.mjs
```
