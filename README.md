# Arabian Shawarma — Full-Stack Ordering Platform

Production-oriented online food ordering platform for **Arabian Shawarma** featuring **Guest Checkout** (no customer login required), **Cash on Delivery**, **PhonePe UPI QR payment with manual owner verification**, and a **JWT-protected Owner Admin Dashboard**.

---

## Technology Stack

- **Frontend**: React, Vite, JavaScript, React Router, Axios, Lucide React, Dark Glassmorphism CSS
- **Backend**: Java 27, Spring Boot 4.2.0, Maven 3.9.16, Spring Web, Spring Data JPA, Spring Security, JJWT, Bean Validation, Hibernate
- **Database**: MySQL 8 (`arabian_shawarma_db`)

---

## 1. MySQL Database Setup

Create the database on your MySQL 8 server:

```sql
CREATE DATABASE IF NOT EXISTS arabian_shawarma_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

Hibernate (`ddl-auto: update`) creates and maintains these tables automatically on startup:
- `menu_items` (seeded idempotently with the 16 confirmed poster dishes)
- `orders` (indexed by unique `order_reference`, `phone`, `order_status`, `created_at`)
- `order_items` (snapshots of item name, unit price, quantity, and line total)
- `payments` (unique constraint on `transaction_reference` to block duplicate UTR reuse)
- `admin_users` (BCrypt password hashes with `ROLE_ADMIN`)

---

## 2. Environment Configuration

### Backend (`backend/.env.example`)
Set these environment variables before starting Spring Boot (never commit real secrets):

- `PORT=8080`
- `DB_HOST=localhost`
- `DB_PORT=3306`
- `DB_NAME=arabian_shawarma_db`
- `DB_USERNAME=<your_mysql_username>`
- `DB_PASSWORD=<your_mysql_password>`
- `CORS_ALLOWED_ORIGINS=http://localhost:5173`
- `JWT_SECRET=<random_secret_at_least_32_characters>`
- `JWT_EXPIRATION_MS=86400000`
- `OWNER_INIT_USERNAME=<initial_owner_username>` (only used if `admin_users` is empty)
- `OWNER_INIT_PASSWORD=<initial_owner_password>` (BCrypt-hashed on startup; clear after provisioning)
- `DELIVERY_DEFAULT_CHARGE=0.00` (temporary configurable default until distance slabs are added)
- `DELIVERY_CHARGE_CONFIGURED=false`

### Frontend (`frontend/.env.example`)
```powershell
cd frontend
Copy-Item .env.example .env
```
- `VITE_API_BASE_URL=http://localhost:8080/api/v1`

---

## 3. Startup & Build Commands

### Backend (Maven 3.9.16 + Java 27)
```powershell
cd backend
mvn clean verify
mvn spring-boot:run
```

### Frontend (React + Vite)
```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Production build:
```powershell
cd frontend
npm.cmd run build
```

---

## 4. API Endpoints

### Public Guest & Menu Endpoints
- `GET /api/v1/health` — Service health status
- `GET /api/v1/menu` — Confirmed available menu items
- `GET /api/v1/menu/{slug}` — Single dish details
- `POST /api/v1/orders/guest` — Place a guest order (server calculates prices/totals; COD starts `PENDING_COLLECTION`; UPI QR requires unique UTR and starts `PAYMENT_VERIFICATION_PENDING`)
- `GET /api/v1/orders/reference/{orderReference}?phone={phone}` — Phone-verified guest order confirmation lookup

### Owner Authentication & Protected Admin Endpoints (`ROLE_ADMIN` JWT)
- `POST /api/v1/admin/auth/login` — Authenticate owner credentials and receive signed JWT
- `GET /api/v1/admin/orders` — List customer orders (optional `?status=`)
- `GET /api/v1/admin/orders/{id}` — Full order details
- `PATCH /api/v1/admin/orders/{id}/status` — Transition order status (`NEW`, `ACCEPTED`, `PREPARING`, `READY`, `OUT_FOR_DELIVERY`, `DELIVERED`, `REJECTED`)
- `PATCH /api/v1/admin/orders/{id}/payment-status` — Verify/reject UPI payment (`VERIFIED`, `REJECTED`, `PAYMENT_VERIFICATION_PENDING`) or mark COD `COLLECTED`
- `GET /api/v1/admin/menu` & `PATCH /api/v1/admin/menu/{id}/availability` — Manage item availability

---

## 5. Testing Guest Orders & Owner Verification

1. Start MySQL 8 and the Spring Boot backend with `OWNER_INIT_USERNAME` and `OWNER_INIT_PASSWORD` set for initial provisioning.
2. Start the frontend (`npm.cmd run dev`), add items to the cart, and submit an order on `/checkout` as a guest (no login required).
3. Test **Cash on Delivery** and **UPI QR** (scan [phonepe-shop-qr.jpg](frontend/public/images/phonepe-shop-qr.jpg) and submit a unique UTR) — confirm UPI orders show `PAYMENT_VERIFICATION_PENDING` and duplicate UTRs return `409 Conflict`.
4. Verify `/order-confirmation/{ref}` requires the matching checkout mobile number.
5. Sign in at `/admin` using the provisioned owner credentials, verify the UPI payment, and advance the order status.
