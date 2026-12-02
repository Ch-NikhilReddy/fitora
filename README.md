# Fitora

A storefront for premium dry fruits and nuts, built with TanStack Start and Supabase. Customers can browse products, manage a cart and wishlist, check out in three steps, and track their orders. An admin area handles products, orders, inventory, and coupons.

## Features

- **Shopping:** product catalog, product detail pages, search, cart, and wishlist
- **Checkout:** address step, order summary, and a confirmation page, with coupon support
- **Accounts:** sign up, log in, profile management, and saved addresses (Supabase Auth)
- **Orders:** persistent order history with atomic checkout and stock tracking
- **Admin:** a separate admin login with product, order, and coupon management
- **Content pages:** contact, shipping, returns, privacy, and terms
- **SEO:** sitemap, robots.txt, and per-route metadata

## Tech Stack

- [TanStack Start](https://tanstack.com/start) and TanStack Router, built with Vite
- React 19 and TypeScript
- Supabase for the database, authentication, and row-level security
- TanStack Query for server state and Zustand for client state
- Tailwind CSS v4 with Radix UI and shadcn/ui components
- Netlify for deployment

## Getting Started

### Prerequisites

- Node.js 20 or later
- A Supabase project

### Installation

```bash
git clone https://github.com/Ch-NikhilReddy/fitora.git
cd fitora
npm install
cp .env.example .env.local
```

Open `.env.local` and set:

| Variable | Description |
| --- | --- |
| `VITE_SUPABASE_URL` | Project URL from Supabase under Project Settings, then API |
| `VITE_SUPABASE_ANON_KEY` | Public anon key from the same page |

### Database Setup

Follow [SUPABASE_SETUP.md](./SUPABASE_SETUP.md). It runs the migrations in `supabase/migrations/` in order, which create the products, orders, inventory, coupons, and admin policies.

### Run Locally

```bash
npm run dev
```

Then open the URL that Vite prints in the terminal.

### Build

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
  routes/      File-based pages: shop, product, cart, checkout, admin, auth, policies
  components/  Shared UI such as Nav, Footer, ProductCard, and page states
  hooks/       Data hooks for products, orders, addresses, and coupons
  lib/         Supabase client, commerce logic, SEO helpers, and search
  store/       Zustand store for cart and client state
supabase/
  migrations/  SQL migrations for schema, policies, and orders
```

## Deployment

The app builds to `dist/` and deploys to Netlify. `netlify.toml` sets the build command and redirects `/sitemap` to `/sitemap.xml`. Add the same two `VITE_` variables in the Netlify site settings.
