# Deploying StyleKart to AWS (step by step)

**Setup:** one Ubuntu EC2 server runs everything.

```
Browser ──► Nginx (port 80/443)
              ├── /            → React build (frontend/dist)
              ├── /static/     → Django admin CSS/JS (backend/staticfiles)
              ├── /media/      → product & category images (backend/media)
              └── /api/, /admin/ → Gunicorn → Django → PostgreSQL (same server)
```

Because the site and the API are on the same domain, there are no CORS problems. The frontend simply calls `/api`.

---

## Step 0: Prepare the code on your PC (once)

Your `settings.py` hard-codes `SECRET_KEY`, `DEBUG = True` and `ALLOWED_HOSTS = []`. A live server can't run like that. Change them so they're read from `.env`.

**0.1 Edit `backend/config/settings.py`:**

Replace these three lines:

```python
SECRET_KEY = 'django-insecure-...'
DEBUG = True
ALLOWED_HOSTS = []
```

with:

```python
SECRET_KEY = os.getenv("SECRET_KEY", "django-insecure-dev-only")
DEBUG = os.getenv("DEBUG", "False") == "True"
ALLOWED_HOSTS = [h for h in os.getenv("ALLOWED_HOSTS", "127.0.0.1,localhost").split(",") if h]
CSRF_TRUSTED_ORIGINS = [o for o in os.getenv("CSRF_TRUSTED_ORIGINS", "").split(",") if o]
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
```

Under `STATIC_URL = "static/"` add:

```python
STATIC_ROOT = BASE_DIR / "staticfiles"
```

**0.2** Add one line to `backend/requirements.txt`:

```
gunicorn==23.0.0
```

**0.3** Add `staticfiles/` to `.gitignore`.

**0.4** Make sure your local `backend/.env` contains `DEBUG=True`, so local development still works. Then commit and push to GitHub:

```powershell
git add .
git commit -m "Production-ready settings"
git push
```

> The old secret key is in your Git history. That's fine because the server will use a brand-new key (step 6).

---

## Step 1: AWS account basics

1. Sign in at **console.aws.amazon.com**.
2. Top-right, choose the region **Asia Pacific (Mumbai) ap-south-1**. It's closest to your users (your app uses `Asia/Kolkata`).
3. Go to **Billing → Budgets → Create budget → Zero spend budget**. AWS will email you if anything starts costing money.

---

## Step 2: Launch the server (EC2)

**EC2 → Instances → Launch instance:**

| Setting | Value |
|---|---|
| Name | `stylekart` |
| AMI | **Ubuntu Server 24.04 LTS** |
| Instance type | `t3.micro` (or `t2.micro`), free-tier eligible |
| Key pair | **Create new** → name `stylekart-key`, type RSA, format `.pem` → download it and keep it safe |
| Network → Security group | Create new, with these rules: **SSH (22) from My IP**, **HTTP (80) from Anywhere**, **HTTPS (443) from Anywhere** |
| Storage | 20 GiB gp3 |

Click **Launch instance**.

**Give it a fixed IP:** EC2 → **Elastic IPs → Allocate** → select it → **Actions → Associate** → pick the `stylekart` instance. Use this IP from now on. It's shown as `YOUR_IP` below.

---

## Step 3: Connect to the server from Windows

Move the key to a safe folder, for example `C:\Users\biwaj\.ssh\stylekart-key.pem`, and lock down its permissions:

```powershell
icacls "$env:USERPROFILE\.ssh\stylekart-key.pem" /inheritance:r /grant:r "$($env:USERNAME):R"
```

```powershell
ssh -i "$env:USERPROFILE\.ssh\stylekart-key.pem" ubuntu@YOUR_IP
```

Type `yes` the first time. You're now on the server. **Every command from here until Step 7 runs on the server.**

---

## Step 4: Install software on the server

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y python3-venv python3-dev build-essential libpq-dev postgresql nginx git
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
```

Check: `node -v` should show v22, and `psql --version` should print a version.

---

## Step 5: Create the database

Choose a strong password and use it in place of `STRONG_DB_PASSWORD`:

```bash
sudo -u postgres psql <<'SQL'
CREATE USER stylekart_user WITH PASSWORD 'STRONG_DB_PASSWORD';
CREATE DATABASE stylekart_db OWNER stylekart_user;
SQL
```

---

## Step 6: Get the code and set up Django

Your GitHub repo is **private**, so the server needs permission to download it. Give it a read-only **deploy key**:

```bash
ssh-keygen -t ed25519 -C "stylekart-server" -f ~/.ssh/id_ed25519 -N ""
cat ~/.ssh/id_ed25519.pub
```

Copy the line it prints. On GitHub, open the repo → **Settings → Deploy keys → Add deploy key**. Paste it, name it `aws-server`, leave **Allow write access** unticked and click **Add key**. Then:

```bash
cd ~
git clone git@github.com:banita7657/stylekart.git
cd ~/stylekart/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Generate a new secret key and copy the output:

```bash
python -c "from django.core.management.utils import get_random_secret_key as k; print(k())"
```

Create the server's `.env` file:

```bash
nano ~/stylekart/backend/.env
```

Paste this, filling in your values:

```
SECRET_KEY='PASTE-THE-NEW-KEY'
DEBUG=False
ALLOWED_HOSTS=YOUR_IP
CSRF_TRUSTED_ORIGINS=http://YOUR_IP

DB_NAME=stylekart_db
DB_USER=stylekart_user
DB_PASSWORD='STRONG_DB_PASSWORD'
DB_HOST=localhost
DB_PORT=5432

CORS_ALLOWED_ORIGINS=http://YOUR_IP
FRONTEND_URL=http://YOUR_IP
DEFAULT_FROM_EMAIL=StyleKart <noreply@stylekart.local>
```

Save with **Ctrl+O, Enter**, then exit with **Ctrl+X**.

Don't run `migrate` yet. Step 7 loads your existing database first.

---

## Step 7: Copy your products and images to the server

Your product data lives in your local PostgreSQL database. The images are in `backend/media/`. Git ignores that folder, so it's **not** on GitHub. Copy both over.

**On your PC (PowerShell)**, export the database. Adjust the path to wherever PostgreSQL is installed:

```powershell
& "C:\Program Files\PostgreSQL\17\bin\pg_dump.exe" -U stylekart_user -h localhost -d stylekart_db --no-owner --no-acl -f stylekart_data.sql
```

Upload the data and the images:

```powershell
scp -i "$env:USERPROFILE\.ssh\stylekart-key.pem" stylekart_data.sql ubuntu@YOUR_IP:~/
```

```powershell
scp -i "$env:USERPROFILE\.ssh\stylekart-key.pem" -r backend\media ubuntu@YOUR_IP:~/stylekart/backend/
```

**On the server**, load it into the empty database, then finish the Django setup:

```bash
cd ~/stylekart/backend && source venv/bin/activate
psql "postgresql://stylekart_user:STRONG_DB_PASSWORD@localhost/stylekart_db" -f ~/stylekart_data.sql
python manage.py migrate
python manage.py collectstatic --noinput
```

This brings over your products, the category image links and your local users, so log in to `/admin` with your existing admin account. `migrate` should report nothing new to apply.

> **Only want fresh demo data instead?** Skip the export and upload. On the server, run `python manage.py migrate`, `python manage.py seed_data`, `python manage.py createsuperuser` and `python manage.py collectstatic --noinput`. You'll get the plain coloured placeholder images, though.

---

## Step 8: Run Django with Gunicorn (as a service)

```bash
sudo nano /etc/systemd/system/stylekart.service
```

```ini
[Unit]
Description=StyleKart Django (Gunicorn)
After=network.target postgresql.service

[Service]
User=ubuntu
Group=www-data
WorkingDirectory=/home/ubuntu/stylekart/backend
ExecStart=/home/ubuntu/stylekart/backend/venv/bin/gunicorn config.wsgi:application --bind 127.0.0.1:8000 --workers 3
Restart=always

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now stylekart
sudo systemctl status stylekart      # should say "active (running)"; press q to exit
```

---

## Step 9: Build the React frontend

```bash
cd ~/stylekart/frontend
echo "VITE_API_URL=/api" > .env.production
npm ci
npm run build
```

This creates `~/stylekart/frontend/dist`.

---

## Step 10: Configure Nginx

```bash
sudo nano /etc/nginx/sites-available/stylekart
```

```nginx
server {
    listen 80;
    server_name YOUR_IP;

    client_max_body_size 10M;

    root /home/ubuntu/stylekart/frontend/dist;
    index index.html;

    location /api/   { proxy_pass http://127.0.0.1:8000; include /etc/nginx/proxy_params; }
    location /admin/ { proxy_pass http://127.0.0.1:8000; include /etc/nginx/proxy_params; }

    location /static/ { alias /home/ubuntu/stylekart/backend/staticfiles/; }
    location /media/  { alias /home/ubuntu/stylekart/backend/media/; }

    location / { try_files $uri /index.html; }
}
```

The last line makes React Router pages like `/products` or `/cart` work when someone refreshes the page.

```bash
sudo ln -s /etc/nginx/sites-available/stylekart /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
chmod 755 /home/ubuntu
sudo nginx -t
sudo systemctl restart nginx
```

**Open `http://YOUR_IP` in your browser.** The store should load with all images. `http://YOUR_IP/admin` should show the Django admin.

---

## Step 11 (recommended): Domain name + HTTPS

1. Buy a domain from any registrar, or in **Route 53**.
2. Create two **A records**, `@` and `www`, both pointing to `YOUR_IP`.
3. On the server:

```bash
sudo sed -i 's/server_name YOUR_IP;/server_name yourdomain.com www.yourdomain.com;/' /etc/nginx/sites-available/stylekart
sudo systemctl reload nginx
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

4. Update `~/stylekart/backend/.env`:

```
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
CSRF_TRUSTED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
CORS_ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
FRONTEND_URL=https://yourdomain.com
```

```bash
sudo systemctl restart stylekart
```

The certificate renews itself automatically.

---

## Updating the site later

Push changes from your PC, then on the server run:

```bash
cd ~/stylekart && git pull
cd backend && source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py collectstatic --noinput
sudo systemctl restart stylekart
cd ../frontend && npm ci && npm run build
```

---

## Troubleshooting

| Problem | Check |
|---|---|
| **502 Bad Gateway** | `sudo journalctl -u stylekart -n 50` shows Django/Gunicorn errors (often a wrong `.env` value) |
| **400 Bad Request** | Your IP or domain is missing from `ALLOWED_HOSTS` |
| Images or admin CSS missing | Did you run `collectstatic` and copy `media/`? Did you run `chmod 755 /home/ubuntu`? |
| Page refresh gives 404 | The `try_files $uri /index.html;` line in the Nginx config is missing |
| Nginx errors | `sudo tail -n 50 /var/log/nginx/error.log` |

## Good to know

- **Password-reset emails** use Django's console email backend, so on the server they only appear in `journalctl -u stylekart`. To send real emails later, set up **Amazon SES** and switch `EMAIL_BACKEND` to SMTP.
- **Cost:** a `t3.micro` is covered while you're on AWS's free tier or free credits. After that it's roughly ₹700–900 a month. AWS also charges a small amount for a public IPv4 address. The zero-spend budget from Step 1 will warn you.
- **Backups:** take an occasional EBS snapshot (EC2 → Volumes → Create snapshot), or run `pg_dump` on the server.
