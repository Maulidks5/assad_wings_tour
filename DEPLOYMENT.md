# Assad Wings Tours and Travel on cPanel

## Before the first deployment

- Confirm the website hostname and enable SSL in cPanel. Set the site's document root to the project's `public` directory. If cPanel locks the main domain to `public_html`, ask the hosting provider to point it to `public`.
- Select PHP 8.4.1 or later for both the website and CLI. Enable `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `dom`, `curl`, `iconv`, `gd` and `zip`. Composer checks the remaining requirements from the lock file.
- Create a fresh production MySQL database and database user in cPanel. Grant privileges on that database and use the full cPanel-prefixed names. Seed a fresh catalog or arrange a separate content import if the local catalog has been edited.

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

3. Edit `~/.assad-wings.env`. Set the actual HTTPS `APP_URL`, MySQL credentials, office mailbox password and first admin email and password. Keep `APP_KEY` blank for the first deployment. The script will generate it and save it in the application's production `.env`.
4. Run the deployment. Use the seed option only for a fresh installation that should start with the included catalog and a new owner account.

   ```bash
   bash deploy/cpanel-deploy.sh --seed-initial-catalog
   ```

   Set `CPANEL_PHP_BIN` or `CPANEL_COMPOSER_BIN` if cPanel uses different paths. On subsequent deployments, run `git pull --ff-only origin main`, then run the deployment script without the seed option. Preserve the production `.env` and its app key and back up the database and `storage/app/public` before updating. If changing an environment value later, edit the application's production `.env` and rerun the deployment script so the config cache is rebuilt.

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
