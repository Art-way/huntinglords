# Huntinglords

Huntinglords is an independent deer-recovery publication built with Next.js 16, MongoDB and a protected editorial dashboard.

## Local development

Install dependencies and create the initial administrator, categories and five launch articles:

```bash
pnpm install --frozen-lockfile
pnpm db:seed
pnpm content:seed
```

On Windows, start the local MongoDB instance and Next.js together:

```bash
pnpm dev:all
```

The public site is available at `http://localhost:3000`; the dashboard is at `/admin/login`.

## First deployment on an Ubuntu VPS

The production stack runs natively with Node.js 22, MongoDB 8, systemd and Nginx. Docker is not required.

### 1. Install the runtime

Install these packages before cloning the project:

- Node.js 22 and Corepack
- MongoDB Community Edition 8.0
- Git and Nginx
- Certbot with its Nginx integration

Use the official installation instructions for [MongoDB Community Edition](https://www.mongodb.com/docs/v8.0/tutorial/install-mongodb-on-ubuntu/) and [Node.js 22](https://nodejs.org/en/download/archive/v22).

Enable the services and pnpm:

```bash
sudo systemctl enable --now mongod nginx
sudo corepack enable
```

### 2. Clone the repository

```bash
sudo mkdir -p /var/www/huntinglords
sudo chown -R "$USER":"$USER" /var/www/huntinglords

git clone https://github.com/Art-way/huntinglords.git /var/www/huntinglords
cd /var/www/huntinglords
```

For a private repository, authenticate with a GitHub deploy key or a read-only fine-grained token before running `git clone`.

### 3. Create the production environment

```bash
openssl rand -hex 48
nano .env
```

The repository includes a safe `.env` with placeholder secrets. Paste the generated value into `AUTH_SECRET`, replace `ADMIN_PASSWORD` with a strong unique password, and keep these production values:

```env
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DB=huntinglords
NEXT_PUBLIC_SITE_URL=https://huntinglords.com
UPLOAD_DIR=shared/uploads
```

The committed `.env` must contain placeholders only. Never commit the real production secret or password. Local private values belong in the ignored `.env.local` file.

```bash
sudo chown "$USER":www-data .env
sudo chmod 640 .env
```

### 4. Install, seed and build

```bash
pnpm install --frozen-lockfile

# Run these two commands once on the first deployment.
pnpm db:seed
pnpm content:seed

pnpm build

mkdir -p .next/standalone/.next/static .next/standalone/public shared/uploads
cp -a .next/static/. .next/standalone/.next/static/
cp -a public/. .next/standalone/public/

sudo chown -R www-data:www-data shared
sudo chmod 750 shared shared/uploads
```

`pnpm content:seed` creates or updates the five launch articles in the new MongoDB database. The article text is stored in `scripts/seed-articles.ts`, and the launch images are stored in `public/images/articles`.

### 5. Start the application with systemd

```bash
sudo cp deploy/huntinglords.service /etc/systemd/system/huntinglords.service
sudo systemctl daemon-reload
sudo systemctl enable --now huntinglords
sudo systemctl status huntinglords --no-pager
```

### 6. Configure Nginx and HTTPS

```bash
sudo cp deploy/nginx.conf /etc/nginx/sites-available/huntinglords
sudo ln -sfn /etc/nginx/sites-available/huntinglords /etc/nginx/sites-enabled/huntinglords
sudo nginx -t
sudo systemctl reload nginx

sudo certbot --nginx -d huntinglords.com -d www.huntinglords.com
sudo certbot renew --dry-run
```

### 7. Verify the deployment

```bash
curl -I https://huntinglords.com
curl https://huntinglords.com/api/health
sudo journalctl -u huntinglords -n 100 --no-pager
```

The health endpoint must return:

```json
{"status":"healthy","database":"mongodb"}
```

## Future updates

```bash
cd /var/www/huntinglords
git pull --ff-only
pnpm install --frozen-lockfile
pnpm build

mkdir -p .next/standalone/.next/static .next/standalone/public
cp -a .next/static/. .next/standalone/.next/static/
cp -a public/. .next/standalone/public/

sudo systemctl restart huntinglords
sudo systemctl status huntinglords --no-pager
```

Do not rerun the seed commands during an ordinary update unless the seed content itself was intentionally changed.

## Article and database migration

The five launch articles will appear on a fresh server after `pnpm content:seed` is run. MongoDB database files are intentionally excluded from Git.

Content created or edited later through the dashboard exists only in MongoDB and will not move through Git. To transfer later dashboard content to another server, use `mongodump` on the old server and `mongorestore` on the new server. Back up `shared/uploads` at the same time so uploaded images are preserved.

The complete native deployment reference is also available in `DEPLOY.md`.
