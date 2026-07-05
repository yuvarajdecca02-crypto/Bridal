# Bridal

Online bridal makeup booking platform for Hyderabad. Customers browse artist
portfolios, book services against an artist's open availability, and leave
reviews after a completed appointment.

## Project layout

```
01_Business .. 07_Maintenance/   Source planning docs (Vision, BRD, PRD, etc.)
server/                          Express + PostgreSQL (Prisma) REST API
client/                          Next.js frontend
```

## Core MVP scope

- Auth (customer / artist roles, JWT)
- Artist profiles with bio, portfolio images, and published/unpublished state
- Services (name, price, duration) managed per artist
- Availability slots and a booking flow that reserves a slot atomically
- Booking lifecycle: PENDING → CONFIRMED → COMPLETED, or CANCELLED
- Reviews on completed bookings, rolled up into an artist's average rating

Payments and in-app chat are intentionally out of scope for this pass.

## Running locally

### 1. Database

```bash
createdb bridal
```

### 2. API server

```bash
cd server
cp .env.example .env   # set DATABASE_URL / JWT_SECRET
npm install
npx prisma migrate dev
npm run dev             # http://localhost:4000
```

### 3. Frontend

```bash
cd client
cp .env.example .env.local
npm install
npm run dev              # http://localhost:3000
```

Register once as an Artist to create a profile, publish it, add a service and
an availability slot, then register/log in as a Customer to browse artists
and book.
