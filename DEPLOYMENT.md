# Assad Wings Tours and Travel on cPanel

## Before the first deployment

- Confirm the website hostname and enable SSL in cPanel. Set the site's document root to the project's `public` directory. If cPanel locks the main domain to `public_html`, ask the hosting provider to point it to `public`.
- Select PHP 8.4.1 or later for both the website and CLI. Enable `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `dom`, `curl`, `iconv`, `gd` and `zip`. Composer checks the remaining requirements from the lock file.
- The existing production database is `assadtours_db`, with cPanel user `assadtours_user`. It already has an imported schema. Back it up before deployment and verify that imported administrator accounts are intended for production.

## First deployment

1. Clone the Assad Wings GitHub repository from cPanel Terminal, outside the public web root. The Git repository includes the compiled `public/build` assets. If GitHub requires authentication, configure repository access in cPanel before cloning.

   ```bash
   mkdir -p /home/assadtours/repositories
   cd /home/assadtours/repositories
   git clone --branch main https://github.com/Maulidks5/assad_wings_tour.git assad-wings
   ```

   The release archive is an alternative for hosting accounts without Git access.
2. Create the private environment file and set its permissions.

   ```bash
   cd /home/assadtours/repositories/assad-wings
   install -m 600 deploy/env.production.example ~/.assad-wings.env
   ```

3. Edit `~/.assad-wings.env`. Set the following deployment values, then add the database and mailbox passwords directly on the server. Remove the sample `ADMIN_EMAIL` and `ADMIN_PASSWORD` lines for the imported database. If this is a new application environment, leave `APP_KEY` blank. Preserve the existing key if the application has already run in production.

   ```dotenv
   APP_URL=https://assadtours.com
   DB_HOST=localhost
   DB_PORT=3306
   DB_DATABASE=assadtours_db
   DB_USERNAME=assadtours_user
   ```

4. Run the deployment using the imported database.

   ```bash
   bash deploy/cpanel-deploy.sh
   ```

   The `--seed-initial-catalog` option is for an empty database. Set `CPANEL_PHP_BIN` or `CPANEL_COMPOSER_BIN` if your host uses different paths. If changing environment values later, edit the application's production `.env` and rerun the deployment script to refresh the config cache.

## Publish future updates

On your Mac, review `git status --short` and `git diff` from the project folder. The script rebuilds the frontend, stages all non-ignored changes, commits them, and pushes `main`.

```bash
bash scripts/git-push-update.sh "Describe the update"
```

On cPanel, back up `assadtours_db` and uploaded files under `storage/app/public` before applying the update. Run the following from the existing production checkout:

```bash
cd /home/assadtours/repositories/assad-wings
bash deploy/cpanel-update.sh
```

If the update script itself has not reached cPanel yet, bootstrap it with one fast-forward pull:

```bash
git pull --ff-only origin main
bash deploy/cpanel-deploy.sh
```

## Background mail delivery

The production template uses Laravel's database queue and secure SMTP on `mail.assadtours.com:465`. Configure a supervised queue worker if available. On cPanel, one alternative is a cron entry like the following, using the actual paths and the host's `flock` command:

```cron
* * * * * cd /home/assadtours/repositories/assad-wings && flock -n storage/framework/queue-worker.lock /opt/cpanel/ea-php84/root/usr/bin/php artisan queue:work --stop-when-empty --tries=3 --timeout=90 >> storage/logs/queue-worker.log 2>&1
```

## Verify before opening the site to customers

- Check HTTPS and `/up`, then open the homepage, tours, transfers, flights and contact pages.
- Sign in with the production owner account. Confirm that only authorized staff have admin access.
- Submit controlled test enquiries and verify that office notifications arrive at `info@assadtours.com`. Verify any customer confirmation and PDF link using a controlled test address.
- Verify the Flights queue, catalog details and media links. Confirm the approved public phone or WhatsApp details if the business will use those channels.
- Remove the initial admin password from the production environment files after confirming first sign-in. Preserve the app key. Archive or remove the release archive from the host after deployment.
