# Huntinglords

Huntinglords is an independent deer-recovery publication built with Next.js 16, MongoDB and a protected editorial dashboard.

## Local development

Install dependencies and create the initial administrator, categories and ten launch articles:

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

## Importing a complete article from JSON

Open **Dashboard → Posts → New post** (or any existing post) and use **Import article JSON** at the top of the form. Download the schema v1 template from the same panel, choose the completed `.json` file, review the validation preview, select an article when the file contains several, and press **Load into form**. The importer never saves or publishes automatically; the editor must review the populated form and press **Save content**.

Schema v1 supports `title`, `slug`, `categorySlug`, `excerpt`, `content`, `status`, `featured`, `seoTitle`, `seoDescription`, `focusKeyword`, `canonicalUrl`, `publishedAt`, `reviewedBy`, `keyTakeaways`, `sources`, `faqs` and `imageAlt`. A file may contain one article at its root, an `article` object, or an `articles` array of up to 25 articles. Imported image files and remote featured-image URLs are deliberately ignored, so the featured image must be uploaded manually. HTML is sanitized on import and again when the post is saved.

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

pnpm build:vps

mkdir -p .next/standalone/.next/static .next/standalone/public shared/uploads
cp -a .next/static/. .next/standalone/.next/static/
cp -a public/. .next/standalone/public/

sudo chown -R www-data:www-data shared
sudo chmod 750 shared shared/uploads
```

`pnpm content:seed` creates or updates all ten launch articles in MongoDB. Articles 1–5 are stored in `scripts/seed-articles.ts`; articles 6–10 are stored in `content/articles-6-10.json`; all launch images are stored in `public/images/articles`.

`pnpm db:seed` reads `.env.local` first and then `.env`. It refuses placeholder or short administrator passwords. Changing `ADMIN_PASSWORD` later does not alter an existing MongoDB password hash until `pnpm db:seed` is intentionally run again.

### Building on a 1 GB VPS

The running standalone application is lightweight, but a Next.js production build can briefly need more memory than a 1 GB VPS provides. This project limits Next.js build concurrency to one worker and provides a 768 MB Node.js heap cap. Create a 2 GB swap file once before building, or build the same commit on a larger machine and deploy the standalone output. With swap enabled, use:

```bash
pnpm build:vps
```

Do not place `shared/uploads`, MongoDB data or environment files inside `.next`; `.next` is generated output and may be replaced by every build.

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
pnpm content:seed
pnpm build:vps

mkdir -p .next/standalone/.next/static .next/standalone/public
cp -a .next/static/. .next/standalone/.next/static/
cp -a public/. .next/standalone/public/

sudo systemctl restart huntinglords
sudo systemctl status huntinglords --no-pager
```

Run `pnpm content:seed` for this release because the tracked launch content now contains ten articles. On later updates, rerun seed commands only when the tracked seed content was intentionally changed.

## Article and database migration

The ten launch articles and their optimized WebP images will appear on a fresh server after `pnpm content:seed` is run. MongoDB database files are intentionally excluded from Git.

Content created or edited later through the dashboard exists only in MongoDB and will not move through Git. To transfer later dashboard content to another server, use `mongodump` on the old server and `mongorestore` on the new server. Back up `shared/uploads` at the same time so uploaded images are preserved.

The complete native deployment reference is also available in `DEPLOY.md`.
