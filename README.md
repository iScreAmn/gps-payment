# GPS Payment

A scalable [Next.js 16](https://nextjs.org) application built with the App Router,
React 19, TypeScript (strict) and Turbopack.

## Tech stack

- **Next.js 16.2.10** — App Router, Server Components by default
- **React 19**
- **TypeScript** in strict mode
- **Turbopack** for dev and build
- **ESLint** with `next/core-web-vitals` + `next/typescript`

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Create your local environment file
cp .env.example .env

# 3. Start the dev server (Turbopack)
npm run dev
```

The app runs on [http://localhost:3000](http://localhost:3000).

### Scripts

| Script              | Description                              |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | Start the dev server with Turbopack      |
| `npm run build`     | Production build with Turbopack          |
| `npm run start`     | Serve the production build               |
| `npm run lint`      | Run ESLint                               |
| `npm run lint:fix`  | Run ESLint and auto-fix                  |
| `npm run typecheck` | Type-check the project without emitting  |

## Project structure

```text
.
├── app/          # Routes, layouts, pages, route handlers (App Router)
├── components/   # Reusable, presentational UI components (shared across features)
├── features/     # Self-contained feature modules (UI + logic + local state)
├── shared/       # Cross-cutting building blocks shared by features & components
├── hooks/        # Reusable React hooks (Client Components)
├── services/     # Data access & external API clients (fetch, SDK wrappers)
├── lib/          # App-level singletons & integrations (clients, config, SDK setup)
├── types/        # Global TypeScript types & type declarations
├── utils/        # Pure, framework-agnostic helper functions
├── constants/    # Static values & app-wide configuration (e.g. site metadata)
├── styles/       # Global stylesheets and design tokens
└── public/       # Static assets served as-is (images, fonts, icons)
```

### Folder responsibilities

- **`app/`** — Everything routing-related. Each folder is a route segment;
  `layout.tsx`, `page.tsx`, `loading.tsx`, `error.tsx` and route handlers live here.
  Components in `app/` are **Server Components by default**.
- **`components/`** — Generic, reusable UI that is not tied to a single feature
  (buttons, inputs, layout primitives).
- **`features/`** — Domain modules. A feature owns its components, hooks and logic,
  keeping related code together and the codebase easy to scale.
- **`shared/`** — Lower-level building blocks reused across features and components.
- **`hooks/`** — Reusable client-side hooks (`use*`). These require `'use client'`.
- **`services/`** — Data fetching and external API access. Keep network logic here
  so components stay declarative.
- **`lib/`** — Configured clients and integrations instantiated once for the app.
- **`types/`** — Shared TypeScript types and ambient declarations.
- **`utils/`** — Pure helper functions with no framework dependencies (easy to test).
- **`constants/`** — Static configuration and magic-value-free constants.
- **`styles/`** — Global CSS and design tokens.
- **`public/`** — Static files served from the site root.

## Conventions

### Server vs Client Components

Components are **Server Components by default**. Add `'use client'` at the top of a
file **only** when you need interactivity, browser APIs, state or effects. Keep
client boundaries as small and as low in the tree as possible for the best
Core Web Vitals.

The project is set up to leverage **Streaming**, **Suspense**, **lazy loading**
(`next/dynamic`), automatic **code splitting** and **image optimization**
(`next/image`) out of the box.

### Path aliases

Import from anywhere using the `@/*` alias instead of relative paths:

```ts
import { siteConfig } from '@/constants/site';
```

## Adding a new page

Create a folder under `app/` — the folder name becomes the URL segment — and add a
`page.tsx`:

```tsx
// app/dashboard/page.tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Dashboard',
};

export default function DashboardPage() {
  return <h1>Dashboard</h1>;
}
```

- Add a `loading.tsx` next to it to stream a Suspense fallback.
- Add an `error.tsx` (Client Component) for error boundaries.
- Use dynamic segments with folders like `app/orders/[id]/page.tsx`.

## Adding a component

Reusable UI goes in `components/`; feature-specific UI goes in that feature's folder
under `features/`.

```tsx
// components/Button.tsx  (Server Component — no 'use client' needed)
type ButtonProps = React.ComponentProps<'button'>;

export function Button(props: ButtonProps) {
  return <button {...props} />;
}
```

Only reach for `'use client'` when the component needs state, effects or event
handlers that run in the browser.

## Flitt payments (redirect flow)

Integration with the [Flitt](https://docs.flitt.com) (TBC Bank) hosted checkout.

### Flow

1. Buyer submits the form in [`features/payment/PaymentButton.tsx`](features/payment/PaymentButton.tsx)
   (`'use client'`) → `POST /api/payment/create`.
2. The route signs the order **on the server** and calls Flitt
   `POST /api/checkout/url`, returning a `checkoutUrl`.
3. The browser is redirected to the Flitt hosted checkout page.
4. After payment Flitt (a) sends a host-to-host callback to
   `POST /api/payment/callback` and (b) redirects the buyer to
   `/payment/result`.
5. The callback **verifies the SHA1 signature** before trusting any field and
   updates the order status idempotently. It must return `200 OK` or Flitt retries.

### Files

| Path                                   | Responsibility                                  |
| -------------------------------------- | ----------------------------------------------- |
| `constants/flitt.ts`                   | API URLs, endpoints, defaults, currencies       |
| `types/flitt.ts`                       | Request/response/callback types                 |
| `lib/flitt.ts`                         | Env-backed config singleton (server only)       |
| `utils/flitt-signature.ts`             | Pure SHA1 sign/verify helpers                   |
| `services/flitt.ts`                    | Flitt API client (`createRedirectOrder`, …)     |
| `services/order-store.ts`              | Order persistence boundary (in-memory stub)     |
| `app/api/payment/create/route.ts`      | Create order → checkout URL                     |
| `app/api/payment/callback/route.ts`    | Verify callback, update status                  |
| `app/checkout/page.tsx`                | Checkout page                                   |
| `app/payment/result/page.tsx`          | Result page (`response_url`)                     |

### Environment

```bash
FLITT_MERCHANT_ID=1549901   # server only
FLITT_SECRET_KEY=test       # server only — never NEXT_PUBLIC_
NEXT_PUBLIC_BASE_URL=...     # used to build response_url / server_callback_url
```

> **Local testing:** `server_callback_url` must be publicly reachable (Flitt calls
> from external IPs), so test the callback via a tunnel or a Vercel preview URL.
> The `response_url` redirect works locally. Replace the in-memory
> `orderStore` with a real database before production.

### Tests

```bash
npm test   # unit test for the signature helper (node:test + type stripping)
```
