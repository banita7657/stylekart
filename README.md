# StyleCart

A full-stack fashion store built with Django REST Framework and React. Customers can search
and filter products, apply coupons, and pay online with Razorpay (test mode) or in cash on delivery.

![Home page](docs/screenshots/home.png)

## Features

**Customers**
- Sign up, log in and reset a password
- Search products, and filter by category, price, size and stock
- MRP with % off, wishlist and cart
- Coupons with a minimum order, expiry date and usage limits
- Pay online with Razorpay, or choose Cash on Delivery
- Track orders, and review products they have bought

**Shop owner (Django admin)**
- Manage products, stock, coupons and orders
- Stock comes back automatically when an order is cancelled
- Online orders that are not paid in 30 minutes are cancelled automatically (with Docker)

## Screenshots

| Product list | Product page |
|---|---|
| ![Product list](docs/screenshots/products.png) | ![Product page](docs/screenshots/product.png) |

| Cart with coupon | Checkout |
|---|---|
| ![Cart](docs/screenshots/cart.png) | ![Checkout](docs/screenshots/checkout.png) |

| Razorpay test payment | Order page |
|---|---|
| ![Razorpay popup](docs/screenshots/razorpay.png) | ![Order page](docs/screenshots/order.png) |

## Tech stack

| Part | Built with |
|---|---|
| Frontend | React 19, React Router 7, Tailwind CSS 4, Vite 8 |
| Backend | Django 5.2, Django REST Framework, JWT login |
| Database | PostgreSQL |
| Payments | Razorpay |
| Running it | Docker Compose, Nginx, Gunicorn |

## Architecture

```mermaid
flowchart LR
    user["Customer's browser"]
    razorpay["Razorpay"]

    subgraph docker["Docker Compose"]
        nginx["frontend<br/>Nginx + React files"]
        django["backend<br/>Django + Gunicorn"]
        cleanup["cleanup<br/>cancels unpaid orders"]
        db[("db<br/>PostgreSQL")]
        media[["Product images"]]
    end

    user -->|"localhost:3000"| nginx
    nginx -->|"/api and /admin"| django
    nginx -->|"/media"| media
    django --> db
    django -->|"saves uploads"| media
    cleanup --> db
    user -->|"pays in popup"| razorpay
    django -->|"creates and checks payments"| razorpay
    cleanup -->|"checks payments"| razorpay
    razorpay -.->|"webhook"| nginx
```

### How an online payment works

```mermaid
sequenceDiagram
    actor C as Customer
    participant R as React
    participant D as Django
    participant P as Razorpay

    C->>R: Clicks Pay Now
    R->>D: Place the order
    D->>D: Save as unpaid, hold the stock
    R->>D: Start the payment
    D->>P: Create a Razorpay order
    R->>P: Open the popup
    C->>P: Pays
    P-->>R: Payment id and signature
    R->>D: Verify the payment
    D->>P: Is the money received?
    D-->>R: Paid, order confirmed
    P-->>D: Webhook (backup if the browser closes)
```

## Run it with Docker

You need [Docker Desktop](https://www.docker.com/products/docker-desktop/) and Git.

```bash
git clone https://github.com/banita7657/stylekart.git
cd stylekart
cp .env.example .env
```

Open `.env` and change `SECRET_KEY` and `DB_PASSWORD`. Then start everything:

```bash
docker compose up --build -d
docker compose exec backend python manage.py seed_data
docker compose exec backend python manage.py createsuperuser
```

- Shop: http://localhost:3000
- Admin: http://localhost:3000/admin/

Stop it with `docker compose down`. Your data is kept.

## Run it without Docker

You need Python 3.11, Node.js 24 and PostgreSQL with an empty database.

**Backend**

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env           # then fill in your database details
python manage.py migrate
python manage.py seed_data
python manage.py runserver
```

**Frontend** (in a second terminal)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173.

## Settings

| Name in `.env` | What it is for |
|---|---|
| `SECRET_KEY` | Keeps Django logins and tokens safe. Use long random text |
| `DEBUG` | `True` only on your own computer |
| `ALLOWED_HOSTS` | Addresses the backend answers to |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Database login |
| `DB_HOST`, `DB_PORT` | Database address (only needed without Docker) |
| `FRONTEND_URL` | Used in password reset links |
| `CORS_ALLOWED_ORIGINS` | Websites allowed to call the API |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Razorpay test keys |
| `RAZORPAY_WEBHOOK_SECRET` | Proves that a webhook really came from Razorpay |

Password reset emails are printed in the backend log, not sent.

## Test a payment

Choose **Pay Online** at checkout, then **Netbanking**, any bank, and click **Success** on
Razorpay's test page. No real money is used.

## Project structure

```
stylekart/
├── backend/              Django API
│   ├── accounts/         Login, signup, password reset
│   ├── products/         Products, search and filters
│   ├── cart/             Cart and applied coupon
│   ├── coupons/          Coupon rules
│   ├── orders/           Checkout, orders and Razorpay
│   ├── reviews/          Product reviews
│   └── wishlist/         Saved products
├── frontend/             React app
├── docs/screenshots/     Pictures used in this README
└── docker-compose.yml    Starts everything together
```

To put it on a live server, see [DEPLOY_AWS.md](DEPLOY_AWS.md).
