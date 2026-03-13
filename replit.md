# Flipkart Clone Workspace

## Overview

A full-featured Flipkart clone e-commerce web application built with React + Vite (frontend) and Node.js/Express (backend), using PostgreSQL with Drizzle ORM.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React 19, Vite, Tailwind CSS, shadcn/ui, Wouter (routing), Embla Carousel, Framer Motion
- **Backend**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Auth**: Session-based with bcryptjs
- **Build**: esbuild (CJS bundle)

## Features

- Product browsing with grid layout, search, category filters
- Product detail pages with image carousel and specs
- Shopping cart with quantity management and real-time totals
- Wishlist functionality
- Checkout with shipping address form
- Order placement and order history
- User authentication (login/signup with sessions)
- 22 static products across 8 categories seeded in database
- Fully responsive design matching Flipkart's look and feel

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── flipkart-clone/     # React+Vite frontend (serves at /)
│   └── api-server/         # Express API server (serves at /api)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/
│           ├── users.ts
│           ├── products.ts (includes categories)
│           ├── cart.ts
│           ├── wishlist.ts
│           └── orders.ts
├── scripts/
│   └── src/seed.ts         # Database seeder (22 products, 8 categories)
```

## API Routes

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/products | List products (search, category, price, pagination) |
| GET | /api/products/:id | Get product detail |
| GET | /api/categories | List categories |
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| POST | /api/auth/logout | Logout |
| GET | /api/auth/me | Get current user |
| GET | /api/cart | Get cart |
| POST | /api/cart | Add to cart |
| PUT | /api/cart/:productId | Update quantity |
| DELETE | /api/cart/:productId | Remove from cart |
| GET | /api/wishlist | Get wishlist |
| POST | /api/wishlist/:productId | Add to wishlist |
| DELETE | /api/wishlist/:productId | Remove from wishlist |
| GET | /api/orders | Order history |
| POST | /api/orders | Place order |
| GET | /api/orders/:id | Order detail |

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly`
- `pnpm --filter @workspace/scripts run seed` — seed the database with products

## Database

- Run schema migration: `pnpm --filter @workspace/db run push`
- Seed data: `pnpm --filter @workspace/scripts run seed`
- Run codegen after OpenAPI changes: `pnpm --filter @workspace/api-spec run codegen`
