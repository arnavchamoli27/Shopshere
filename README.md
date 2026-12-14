# ShopSphere — Full-Stack E-Commerce Platform

<p align="center">
  <strong>Discover. Shop. Experience.</strong>
</p>

<p align="center">
  A modern, full-stack e-commerce application built with the MERN stack, featuring seamless shopping experiences, secure authentication, intelligent inventory management, and a powerful admin dashboard.
</p>

<p align="center">
  <a href="https://shopsphere-2158.onrender.com/"> Live Demo</a> •
  <a href="https://github.com/arnavchamoli27/Shopshere"> GitHub Repository</a>
</p>

---

## Overview

**ShopSphere** is a full-stack e-commerce platform designed to provide a seamless online shopping experience while giving administrators complete control over products, inventory, and orders.

Built using the MERN stack, the application features a responsive customer storefront, secure authentication, product discovery, shopping cart management, order processing, and a comprehensive admin dashboard.

Whether you're browsing products, managing your cart, placing an order, or monitoring store performance, ShopSphere brings everything together in one platform.

## Key Features

### Customer Experience

- **Product Discovery** — Browse products with search, category filters, and sorting.
- **Product Details** — Explore individual product information.
- **Shopping Cart** — Add products, update quantities, and manage cart items.
- **Persistent Cart** — Cart data is maintained using localStorage.
- **Secure Checkout** — Server-side price and stock verification before order placement.
- **Order History** — View previously placed orders.
- **Order Cancellation** — Cancel pending orders.
- **Responsive UI** — Optimized shopping experience across devices.

### Authentication & Security

- Secure user registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based access control for customers and administrators.
- Protected frontend routes and backend APIs.
- Rate limiting on authentication routes.
- Secure HTTP headers using Helmet.
- CORS origin restrictions.
- Server-side input validation and authorization.

### Admin Dashboard

- **Sales Dashboard** — Monitor store performance and sales statistics.
- **Product Management** — Create, update, and delete products.
- **Inventory Management** — Adjust product stock.
- **Low Stock Alerts** — Identify products that need restocking.
- **Order Management** — View and manage customer orders.
- **Order Status Workflow** — Update orders through different stages.
- **Inventory Restoration** — Restore stock when an order is cancelled.

### Order Management

ShopSphere implements server-side order validation and inventory management to help maintain data consistency.

Order lifecycle:

```text
Pending
   │
   ▼
Processing
   │
   ▼
Shipped
   │
   ▼
Delivered

Pending ───────► Cancelled
```

Additional checkout features:
- Server-side price verification.
- Stock availability checks.
- Atomic stock reservation with rollback.
- Automatic inventory restoration on cancellation.
- Free shipping on orders above $100.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| React 18 | Frontend development |
| Vite | Frontend build tool |
| Tailwind CSS | Styling and responsive UI |
| Node.js | Backend runtime |
| Express.js | REST API |
| MongoDB | Database |
| Mongoose | Database modeling |
| JWT | Authentication |
| bcrypt | Password hashing |
| Context API | Global state management |
| Axios | API communication |
| Docker | Containerization |
| Render | Cloud deployment |

## Application Architecture

ShopSphere follows a client-server architecture with a React frontend communicating with an Express REST API.

```text
          ┌────────────────────────┐
          │      React Client      │
          │                        │
          │  Customer Storefront   │
          │  Admin Dashboard       │
          │  Shopping Cart         │
          │  Authentication        │
          └───────────┬────────────┘
                      │
                 Axios / HTTP
                      │
          ┌───────────▼────────────┐
          │     Express Server     │
          │                        │
          │  REST API Routes       │
          │  Authentication        │
          │  Authorization         │
          │  Business Logic        │
          │  Order Processing      │
          └───────────┬────────────┘
                      │
                 Mongoose ODM
                      │
          ┌───────────▼────────────┐
          │       MongoDB          │
          │                        │
          │  Users                 │
          │  Products              │
          │  Orders                │
          └────────────────────────┘
```

## Project Structure

```text
Shopshere/
│
├── client/
│   └── src/
│       ├── components/       # Reusable UI components
│       ├── context/          # AuthContext, CartContext
│       ├── pages/            # Application pages
│       │   └── admin/        # Admin dashboard pages
│       └── utils/            # API and helper utilities
│
├── server/
│   └── src/
│       ├── config/           # Database configuration
│       ├── models/           # Mongoose models
│       ├── controllers/      # Request handlers
│       ├── routes/           # API routes
│       ├── middleware/       # Authentication and authorization
│       ├── utils/            # Backend utilities
│       ├── app.js            # Express application
│       ├── server.js         # Server entry point
│       └── seed.js           # Demo database seeder
│
├── .github/
│   └── workflows/            # CI workflows
│
├── Dockerfile
├── docker-compose.yml
├── render.yaml
├── package.json
└── README.md
```

## Getting Started

Follow these instructions to run ShopSphere locally.

### Prerequisites

Make sure you have:

- Node.js 18 or higher
- npm
- MongoDB (local installation or MongoDB Atlas)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/arnavchamoli27/Shopshere.git

cd Shopshere
```

### 2. Install dependencies

Install root dependencies:

```bash
npm install
```

Install frontend and backend dependencies:

```bash
npm run install:all
```

### 3. Configure environment variables

Create a `.env` file inside the `server` directory.

```bash
cp server/.env.example server/.env
```

Configure the following variables:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
PORT=5000
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### Environment Variables

| Variable | Required | Description |
|---|---|---|
| MONGO_URI | Yes | MongoDB connection string |
| JWT_SECRET | Yes | JWT signing secret |
| PORT | No | Backend port (default: 5000) |
| JWT_EXPIRES_IN | No | Token expiration (default: 7d) |
| CLIENT_URL | No | Allowed frontend origins |
| ADMIN_EMAIL | No | Admin seed account email |
| ADMIN_PASSWORD | No | Admin seed account password |

### 4. Seed the database

Populate your database with demo users and products:

```bash
npm run seed
```

### 5. Start the application

```bash
npm run dev
```

The application will be available at:

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000 |

---

## Demo Accounts

The database seeder creates demo accounts for testing.

| Role | Email | Password |
|---|---|---|
| Admin | admin@shopsphere.com | Admin@123 |
| Customer | customer@shopsphere.com | Customer@123 |

**Note:** These are development demo credentials. Never use default credentials in production. Change the admin credentials before seeding a publicly accessible deployment.

## API Documentation

ShopSphere provides RESTful APIs for authentication, products, orders, and administrative operations.

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a customer |
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/me` | Get current user |

### Product APIs

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/products` | Public |
| GET | `/api/products/categories` | Public |
| GET | `/api/products/:id` | Public |
| POST | `/api/products` | Admin |
| PUT | `/api/products/:id` | Admin |
| DELETE | `/api/products/:id` | Admin |

Supported product filters include:
- Search
- Category
- Sorting
- Pagination
- Minimum and maximum price
- Stock availability

### Order APIs

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/orders` | Authenticated |
| GET | `/api/orders/mine` | Authenticated |
| GET | `/api/orders/:id` | Owner / Admin |
| PUT | `/api/orders/:id/cancel` | Order Owner |
| GET | `/api/orders` | Admin |
| PUT | `/api/orders/:id/status` | Admin |

### Admin APIs

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/admin/stats` | Admin |

### Health Check

```http
GET /api/health
```

Returns the application health status.

---

## Docker Deployment

ShopSphere supports Docker-based deployment.

Build and start the application:

```bash
export JWT_SECRET=$(openssl rand -hex 32)

docker compose up --build -d
```

To optionally populate demo data:

```bash
docker compose exec app node server/src/seed.js
```

Access the application:

```text
http://localhost:5000
```

## Deployment

ShopSphere is deployed using Render.

**Live Application:** [https://shopsphere-2158.onrender.com/](https://shopsphere-2158.onrender.com/)

### Deploy Your Own Instance

1. Fork or clone this repository.
2. Create a MongoDB Atlas cluster.
3. Configure your database credentials.
4. Connect the GitHub repository to Render.
5. Create a new Blueprint using `render.yaml`.
6. Configure the required environment variables.
7. Seed the database.
8. Deploy your application.

The Express server serves the built React application in production, allowing deployment as a single service.

## Future Enhancements

Potential improvements for future versions:

- [ ] Payment gateway integration (Stripe / Razorpay)
- [ ] Product reviews and ratings
- [ ] Wishlist functionality
- [ ] Product image uploads using Cloudinary
- [ ] Email notifications for order updates
- [ ] Advanced product recommendations
- [ ] Automated testing with Jest and Vitest
- [ ] Advanced analytics and reporting

## Contributing

Contributions, suggestions, and feature requests are welcome!

1. Fork the repository.
2. Create a feature branch:

```bash
git checkout -b feature/new-feature
```

3. Commit your changes:

```bash
git commit -m "Add: new feature"
```

4. Push your branch:

```bash
git push origin feature/new-feature
```

5. Open a Pull Request.

## License

This project is licensed under the **MIT License**.

See the [LICENSE](LICENSE) file for details.

## Author

**Arnav Chamoli**

GitHub: [@arnavchamoli27](https://github.com/arnavchamoli27)


</p>
