# API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

- `POST /auth/register` - Register user
- `POST /auth/login` - Login user/admin
- `GET /auth/me` - Current profile (Bearer token)

## Gym

- `GET /gym/plans` - List membership plans
- `POST /gym/plans` - Admin create plan
- `PUT /gym/plans/:id` - Admin update plan
- `DELETE /gym/plans/:id` - Admin delete plan
- `POST /gym/subscriptions` - Subscribe to plan
- `GET /gym/subscriptions/me` - User subscription status
- `GET /gym/subscriptions` - Admin all subscriptions

## Products

- `GET /products?category=&minPrice=&maxPrice=&q=&page=&limit=` - List/search/filter products with pagination
- `POST /products` - Admin create product
- `PUT /products/:id` - Admin update product
- `DELETE /products/:id` - Admin delete product

## Orders

- `POST /orders/checkout` - Checkout cart (mock payment, updates stock)
- `GET /orders/my-orders` - User order history
- `GET /orders` - Admin all orders

## Admin

- `GET /admin/analytics` - Sales/users/orders/stock analytics
- `GET /admin/notifications` - Subscription expiry reminders
