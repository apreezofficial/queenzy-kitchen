# Deploying the API to cPanel

The whole repo is cloned to `~/queenzy-kitchen`; the API is its `backend/` folder. Only `public/` is served: it is copied to your API domain's web folder. `deploy/cpanel-deploy.sh` updates the code, backs up the SQLite database, installs dependencies, migrates, caches config and routes, and refreshes `public/` without touching the web folder's `index.php`. `.env`, `database/database.sqlite` and `storage/` are never overwritten.

## One-time setup (SSH or cPanel Terminal)

```bash
cd ~ && git clone https://github.com/Geeks-Global/queenzy-kitchen.git       # asks for a GitHub username + personal access token (repo scope)
cd queenzy-kitchen/backend
cp .env.example .env
nano .env        # APP_ENV=production, APP_DEBUG=false, APP_URL, CORS_ALLOWED_ORIGINS (your Vercel domain), Paystack, Pusher, KITCHEN_*
WEB_DIR=$HOME/public_html/api bash deploy/cpanel-deploy.sh      # use the folder your API domain serves
php artisan key:generate --force && php artisan config:cache
php artisan kitchen:install --owner-name="Queenzy" --owner-email=you@example.com
```

Point the API domain's document root at `WEB_DIR`. Check it: `curl https://your-api-domain/api/health`.
Then set `LARAVEL_API_URL=https://your-api-domain` in Vercel.

## Updating

```bash
cd ~/queenzy-kitchen/backend && WEB_DIR=$HOME/public_html/api bash deploy/cpanel-deploy.sh
```

## Deploy on every push (GitHub Action)

1. `ssh-keygen -t ed25519 -f queenzy_deploy -N ""` on your computer.
2. Authorize `queenzy_deploy.pub` on the server (cPanel > SSH Access > Import Key, then Authorize).
3. GitHub repo > Settings > Secrets and variables > Actions: add `SSH_HOST`, `SSH_USER`, `SSH_PRIVATE_KEY` (contents of `queenzy_deploy`), and optionally `SSH_PORT` and `HEALTH_URL` (`https://your-api-domain/api/health`).
4. If your web folder is not `~/public_html/api`, set `WEB_DIR` inside the workflow's ssh command.

Pushes that only touch the frontend do not trigger it; Vercel deploys those. Some shared hosts block SSH from GitHub's servers. If so, use `.cpanel.yml` (cPanel > Git Version Control > Deploy HEAD Commit) or run the update command above by hand.

## Rolling back

Database backups are in `storage/backups/` (newest 5). To go back a version: `git reset --hard <old-commit> && bash deploy/cpanel-deploy.sh`. Migrations are not reversed automatically.
