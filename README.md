# ShopSphere

A full-stack e-commerce platform built with the MERN stack: customers browse and buy, admins manage products, inventory and orders.

**Live Demo:** https://shopsphere-2158.onrender.com

**Stack:** MongoDB · Express.js · React 18 (Vite) · Node.js · JWT · Tailwind CSS

## Features

- **Authentication:** register, sign in, persistent sessions with JWT, bcrypt-hashed passwords
- **Role-based access:** `customer` and `admin` roles enforced on the API (middleware) and in the UI (protected routes)
- **Shopping:** product search, category filter, sorting, pagination, product detail pages
- **Cart:** Context API state, persisted in `localStorage`, quantity limits follow stock
- **Checkout and orders:** server-side price and stock verification, atomic stock reservation with rollback, free shipping over $100, order history, customers can cancel pending orders
- **Admin panel:** sales dashboard, product CRUD, one-click inventory adjustment, low-stock alerts, order status workflow (Pending → Processing → Shipped → Delivered / Cancelled; cancelling returns stock)
- **Security:** helmet, CORS allow-list, rate-limited auth routes, input whitelisting, no role escalation at registration
- **Responsive and accessible:** mobile-first layout, keyboard focus styles, labelled forms, reduced-motion support

## Project structure

```
shopsphere/
├── client/            React + Vite + Tailwind
│   └── src/
│       ├── components/  Navbar, ProductCard, ProtectedRoute, ...
│       ├── context/     AuthContext, CartContext
│       ├── pages/       Home, ProductDetail, Cart, Checkout, Orders, admin/*
│       └── utils/       api (axios), format
├── server/            Express API
│   └── src/
│       ├── config/ models/ controllers/ routes/ middleware/ utils/
│       ├── app.js       Express app (also serves client/dist in production)
│       ├── server.js    entry point
│       └── seed.js      demo data
├── Dockerfile, docker-compose.yml, render.yaml
└── .github/workflows/ci.yml
```

## Run locally

Requirements: Node 18+ and a MongoDB instance (local or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster).

```bash
git clone https://github.com/<your-username>/shopsphere.git
cd shopsphere
npm install                 # installs root tooling (concurrently)
npm run install:all         # installs server and client dependencies

cp server/.env.example server/.env   # then edit MONGO_URI and JWT_SECRET
npm run seed                # creates demo users and 16 products
npm run dev                 # API on :5000, client on :5173
```

Open http://localhost:5173

| Role     | Email                    | Password       |
| -------- | ------------------------ | -------------- |
| Admin    | admin@shopsphere.com     | Admin@123      |
| Customer | customer@shopsphere.com  | Customer@123   |

Change the admin credentials with `ADMIN_EMAIL` / `ADMIN_PASSWORD` before seeding any public deployment.

## Environment variables (`server/.env`)

| Variable         | Required | Description                                                   |
| ---------------- | -------- | ------------------------------------------------------------- |
| `MONGO_URI`      | yes      | MongoDB connection string                                     |
| `JWT_SECRET`     | yes      | Long random string used to sign tokens                        |
| `PORT`           | no       | Defaults to 5000                                              |
| `JWT_EXPIRES_IN` | no       | Defaults to `7d`                                              |
| `CLIENT_URL`     | no       | Comma-separated allowed origins when the client is hosted separately |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | no | Used by the seed script                              |

## Deploy

The Express server serves the built React app, so one service is enough.

### Option A: Render (free tier)

1. Create a free MongoDB Atlas cluster, add a database user, and allow network access (`0.0.0.0/0` for a demo). Copy the connection string.
2. Push this repo to GitHub.
3. In Render choose **New → Blueprint**, select the repo (it reads `render.yaml`), and paste `MONGO_URI` when prompted. `JWT_SECRET` is generated for you.
4. Seed the database once from your machine: `MONGO_URI="<atlas-uri>" npm run seed`.

### Option B: Docker

```bash
export JWT_SECRET=$(openssl rand -hex 32)
docker compose up --build -d
docker compose exec app node server/src/seed.js   # optional demo data
```

App available at http://localhost:5000.

### Option C: Separate hosting

Deploy `server/` to any Node host and `client/` to Vercel or Netlify. Set `VITE_API_URL=https://your-api.example.com` at client build time and `CLIENT_URL=https://your-client.example.com` on the server. Add a rewrite of all paths to `/index.html` on the client host.

## API reference

| Method | Endpoint                    | Access   | Description                          |
| ------ | --------------------------- | -------- | ------------------------------------ |
| POST   | `/api/auth/register`        | public   | Create a customer account            |
| POST   | `/api/auth/login`           | public   | Sign in, returns JWT                 |
| GET    | `/api/auth/me`              | user     | Current user                         |
| GET    | `/api/products`             | public   | List with `search, category, sort, page, limit, minPrice, maxPrice, inStock` |
| GET    | `/api/products/categories`  | public   | Distinct categories                  |
| GET    | `/api/products/:id`         | public   | Product detail                       |
| POST   | `/api/products`             | admin    | Create product                       |
| PUT    | `/api/products/:id`         | admin    | Update product or stock              |
| DELETE | `/api/products/:id`         | admin    | Delete product                       |
| POST   | `/api/orders`               | user     | Place order                          |
| GET    | `/api/orders/mine`          | user     | Own orders                           |
| GET    | `/api/orders/:id`           | owner/admin | Order detail                      |
| PUT    | `/api/orders/:id/cancel`    | owner    | Cancel a pending order               |
| GET    | `/api/orders`               | admin    | All orders (`?status=`)              |
| PUT    | `/api/orders/:id/status`    | admin    | Update order status                  |
| GET    | `/api/admin/stats`          | admin    | Dashboard metrics and low stock      |
| GET    | `/api/health`               | public   | Health check                         |

## Ideas for next steps

Stripe payments, image uploads (Cloudinary), product reviews, wishlists, email notifications, automated tests (Jest + Supertest, Vitest).

## License

MIT
