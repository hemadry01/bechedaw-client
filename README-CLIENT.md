# Bechedaw.com — Client

A community buy-and-sell marketplace for pre-owned goods. This repository contains the **Next.js frontend** for buyers, sellers, and administrators.

## Project Overview

Bechedaw.com helps community members discover and trade pre-owned products through searchable listings, seller verification, moderated product submissions, secure checkout, buyer reviews, and an AI-powered shopping assistant.

## Live Application

- **Live URL:** [Add deployed client URL]
- **Server API URL:** [Add deployed server API URL]

## Main Features

### Public Marketplace
- Responsive home page with featured listings and popular categories.
- Browse and search approved product listings.
- Filter by category, price range, condition, and location.
- Sort by price, newest, and popularity; paginate results.
- View listing details and seller information.
- About, Contact, Login, Register, 404, and Unauthorized pages.

### Authentication and Roles
- Registration as a buyer or seller.
- Login, logout, and persistent authenticated sessions using BetterAuth.
- Role-aware navigation and protected dashboard routes.
- Pending sellers see their application status and cannot create listings.
- Existing buyers can apply to become sellers.

### Buyer Dashboard
- Order history and order details.
- Wishlist and profile management.
- Mark eligible orders as delivered.
- Submit one review for an eligible delivered order.

### Seller Dashboard
- Listing creation, editing, and management.
- New listings are submitted for admin approval.
- Sales and order management.
- Seller profile and business information.

### Admin Dashboard
- Manage users, sellers, listings, categories, orders, transactions, and reviews.
- Approve or reject seller applications and product listings.
- Platform statistics and analytics.

### Checkout and AI
- Payment checkout integrated with the configured payment gateway.
- Bechedaw Assistant chat interface for marketplace questions and listing discovery.
- AI recommendations are based on actual marketplace data returned by the backend.

## Technology

The assignment's suggested client stack:

- Next.js (App Router)
- TypeScript or JavaScript
- Tailwind CSS
- HeroUI, DaisyUI, or shadcn/ui (use the library actually installed)
- Framer Motion or Motion (if installed)
- BetterAuth client integration

> Update this list to match the packages actually used in this repository.

## Getting Started

### Requirements

- Node.js (use the version supported by your project)
- npm, pnpm, or yarn
- A running Bechedaw.com backend API

### Installation

```bash
git clone [CLIENT_REPOSITORY_URL]
cd [CLIENT_PROJECT_DIRECTORY]
npm install
```

### Environment Variables

Create a `.env.local` file in the client project root. Add the variables required by your implementation:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Add only public/client-safe configuration here.
# Never put MongoDB credentials, payment secret keys, or AI provider API keys
# in NEXT_PUBLIC_* variables or other browser-exposed configuration.
```

If your app uses additional public variables (for example, an image hosting public identifier), document them here. Do not commit real secrets.

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
npm run build
npm run start
```

## Available Scripts

The exact scripts depend on `package.json`. Common Next.js scripts are:

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run linting, if configured |

## Application Routes

The frontend includes the following page areas (actual route names may differ):

| Area | Purpose |
|---|---|
| `/` | Marketplace home |
| `/listings` | Browse and search listings |
| `/listings/[id]` | Listing details |
| `/categories/[id]` | Category listings |
| `/about` | About the platform |
| `/contact` | Contact page |
| `/login` | User login |
| `/register` | Buyer/seller registration |
| `/dashboard/user` | Buyer dashboard |
| `/dashboard/seller` | Approved seller dashboard |
| `/dashboard/admin` | Admin dashboard |

## Test Accounts

Add working, non-production test credentials before submission. Never publish real user passwords.

| Role | Email | Password |
|---|---|---|
| Admin | [ADMIN_TEST_EMAIL] | [ADMIN_TEST_PASSWORD] |
| Buyer/User | [BUYER_TEST_EMAIL] | [BUYER_TEST_PASSWORD] |
| Approved Seller | [SELLER_TEST_EMAIL] | [SELLER_TEST_PASSWORD] |

## Deployment Checklist

- [ ] Set the production API URL and other required environment variables.
- [ ] Configure the production domain and authentication trusted origins.
- [ ] Confirm private routes remain accessible after refreshing the page.
- [ ] Confirm role-based navigation and route guards work for all roles.
- [ ] Confirm API requests work against the deployed server.
- [ ] Confirm payment return/callback navigation works in production.
- [ ] Test responsive layouts on mobile, tablet, and desktop.
- [ ] Confirm no secrets are exposed in client-side code.

## Related Repository

- **Server repository:** [Add server GitHub URL]

## Notes

Replace all bracketed placeholders, remove technologies and scripts that are not used, and keep the package list synchronized with `package.json`.

email: admin@gmail.com
password:Admin2429
