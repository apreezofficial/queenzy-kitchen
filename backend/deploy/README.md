# Deploying the API to cPanel

The API lives in its own repository, **Geeks-Global/queenzy-kitchen-api** (private), which is the `backend/` folder of the main project published as a repo of its own. It is served at **https://api.queenyskitchen.com**; the website is **https://queenyskitchen.com**.

The repo is cloned to `~/queenzy-kitchen-api`. Only `public/` is served: it is copied to the API domain's web folder. `deploy/cpanel-deploy.sh` updates the code, backs up the SQLite database, installs dependencies, migrates, caches config and routes, and refreshes `public/` without touching the web folder's `index.php`. `.env`, `database/database.sqlite` and `storage/` are never overwritten.

## One-time setup (SSH or cPanel Terminal)

1. In cPanel, add the subdomain `api.queenyskitchen.com` and note its document root (for example `~/api.queenyskitchen.com`). In Select PHP Version choose PHP 8.3 or newer and enable `pdo_sqlite`, `sqlite3`, `mbstring`, `openssl`, `curl`, `fileinfo`, `zip`. Turn on AutoSSL for the subdomain.
2. Clone and configure:

```bash
cd ~ && git clone https://github.com/Geeks-Global/queenzy-kitchen-api.git      # asks for a GitHub username + personal access token (repo scope)
cd queenzy-kitchen-api
cp .env.production.example .env
nano .env        # fill in the blanks: Paystack, Pusher, KITCHEN_* (APP_URL, FRONTEND_URL and CORS are already set)
WEB_DIR=$HOME/api.queenyskitchen.com bash deploy/cpanel-deploy.sh      # use your API domain's document root
php artisan key:generate --force && php artisan config:cache
php artisan kitchen:install --owner-name="Queenzy" --owner-email=you@example.com
```

3. Check it: `curl https://api.queenyskitchen.com/api/health` should answer with `"status":"ok"`.
4. On the website host (Vercel or pxxl) set `LARAVEL_API_URL=https://api.queenyskitchen.com` and `NEXT_PUBLIC_SITE_URL=https://queenyskitchen.com`, then redeploy.
5. Paystack: set the webhook to `https://api.queenyskitchen.com/api/webhooks/payments/paystack`.

## Updating

```bash
cd ~/queenzy-kitchen-api && WEB_DIR=$HOME/api.queenyskitchen.com bash deploy/cpanel-deploy.sh
```

## Deploy on every push (GitHub Action)

The workflow is in this repo at `.github/workflows/deploy.yml`.

1. `ssh-keygen -t ed25519 -f queenzy_deploy -N ""` on your computer.
2. Authorize `queenzy_deploy.pub` on the server (cPanel > SSH Access > Import Key, then Authorize).
3. GitHub repo > Settings > Secrets and variables > Actions: add `SSH_HOST`, `SSH_USER`, `SSH_PRIVATE_KEY` (contents of `queenzy_deploy`), and optionally `SSH_PORT` and `HEALTH_URL` (`https://api.queenyskitchen.com/api/health`).
4. If your web folder is not `~/api.queenyskitchen.com`, edit `WEB_DIR` in the workflow's ssh command.

Some shared hosts block SSH from GitHub's servers. If so, use `.cpanel.yml` (cPanel > Git Version Control > Deploy HEAD Commit) or run the update command above by hand.

## Rolling back

Database backups are in `storage/backups/` (newest 5). To go back a version: `git reset --hard <old-commit> && bash deploy/cpanel-deploy.sh`. Migrations are not reversed automatically.
