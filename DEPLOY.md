# Native VPS deployment

The commands below assume Ubuntu and `/var/www/huntinglords` as the application directory.

## 1. Install services

Install Node.js 22, enable Corepack, install MongoDB Community Edition, Nginx and Certbot. Then enable MongoDB:

```bash
sudo corepack enable
sudo systemctl enable --now mongod
sudo systemctl status mongod --no-pager
```

## 2. Prepare the application

```bash
cd /var/www/huntinglords
pnpm install --frozen-lockfile
pnpm build:vps

mkdir -p .next/standalone/.next/static .next/standalone/public shared/uploads
cp -a .next/static/. .next/standalone/.next/static/
cp -a public/. .next/standalone/public/

sudo chown -R www-data:www-data shared
sudo chmod 750 shared shared/uploads
```

The committed `.env` contains safe placeholders. Replace `AUTH_SECRET` and `ADMIN_PASSWORD` on the server before starting the service. Never commit those real production values. The database URI is `mongodb://127.0.0.1:27017`.

## 3. Seed MongoDB once

```bash
pnpm db:seed
pnpm content:seed
```

`pnpm content:seed` is idempotent and publishes or updates the ten tracked launch articles. The low-memory build command limits Node.js to a 768 MB heap and Next.js to one build worker; a 2 GB swap file is still recommended on a 1 GB VPS.

## 4. Install the application service

```bash
sudo cp deploy/huntinglords.service /etc/systemd/system/huntinglords.service
sudo systemctl daemon-reload
sudo systemctl enable --now huntinglords
sudo systemctl status huntinglords --no-pager
```

## 5. Configure Nginx and HTTPS

```bash
sudo cp deploy/nginx.conf /etc/nginx/sites-available/huntinglords
sudo ln -sfn /etc/nginx/sites-available/huntinglords /etc/nginx/sites-enabled/huntinglords
sudo nginx -t
sudo systemctl reload nginx

sudo certbot --nginx -d huntinglords.com -d www.huntinglords.com
```

## 6. Verify

```bash
curl -I https://huntinglords.com
curl https://huntinglords.com/api/health
sudo journalctl -u huntinglords -n 100 --no-pager
```

The health endpoint must return `{"status":"healthy","database":"mongodb"}`.

## 7. Back up MongoDB

```bash
mkdir -p /var/backups/huntinglords
mongodump --db huntinglords --archive=/var/backups/huntinglords/huntinglords-$(date +%F).archive.gz --gzip
```

Back up `shared/uploads` together with the MongoDB archive. Do not expose MongoDB port 27017 publicly.
