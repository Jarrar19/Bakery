# SweetSpot Bakery — Project Log & Roadmap Report

**Date:** December 15, 2026  
**Project:** `bakery-frontend` (Next.js 16 App Router + Prisma + PostgreSQL)  
**Production URL:** https://bakery-frontend-delta.vercel.app

---

## 1. What Was Done

### A. Bug Fixes & Next.js 16 Modernization
- **TypeScript Resolution (`tsconfig.json`)**: Scoped `"typeRoots"` to `["./node_modules/@types"]` to eliminate `TS2688` ambient type errors (`webidl-conversions` / `whatwg-url`).
- **Invalid Product Route Handling (`app/product/[id]/page.tsx`)**: Replaced `parseInt(id)` with strict positive 32-bit integer validation so invalid paths (e.g. `/product/abc`) return `404` instead of a `500` Prisma validation error.
- **API Validation & Persistence**:
  - `POST /api/products` now validates required fields, enforces non-negative pricing, and persists the `popular` flag.
  - `PATCH` / `DELETE /api/products/[id]` validate IDs, prices, and non-empty fields (`400` on invalid input, `404` on missing records).
  - `PATCH` / `DELETE` / `GET /api/orders/[id]` validate IDs, restrict order status updates (`Preparing`, `Baking`, `Ready`, `Completed`), and return `404` for missing orders.
- **Middleware → Proxy Migration (`proxy.ts`)**: Replaced deprecated `middleware.ts` with `proxy.ts`, removing the Next.js 16 deprecation warning.
- **Fixed Repeated Sign-In Prompt on Storefront (`app/components/Navbar.tsx`)**: Replaced `<Link href="/admin">` with `<a href="/admin">` so Next.js does not prefetch `/admin` in the background on public pages.

### B. Database & Vercel Production Deployment
- **PostgreSQL Migration (`prisma/schema.prisma`)**: Switched Prisma datasource from local SQLite (`file:./dev.db`) to `postgresql` (`env("DATABASE_URL")`).
- **Build Configuration (`package.json`)**: Added `"postinstall": "prisma generate"` and updated `"build"` to `"prisma generate && next build"`.
- **Provisioned Hosting & Database**:
  - Created Vercel project `bakery-frontend` (`prj_Q0DxCrFeURyvCyhTUk21MEbsDfV8`) under team `jarrar19`.
  - Provisioned **Prisma Postgres** (`prisma-postgres-canary-drum`), pushed the schema (`npx prisma db push`), and seeded the 6 starter products (`node prisma/seed.ts`).
  - Configured `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` in Vercel environment variables (`production` and `preview`).

### C. Production-Readiness Upgrades
1. **Admin Login UI & Fail-Closed Auth**:
   - Replaced browser HTTP Basic Auth popups with a dedicated `/admin/login` page, `POST /api/admin/login`, `POST /api/admin/logout`, and an HMAC-SHA256 `HttpOnly` session cookie (`sweetspot_admin_session`).
   - Production mode fails closed if `ADMIN_USERNAME` or `ADMIN_PASSWORD` are unset.
   - Added a **Sign Out** button to `/admin`.
2. **Secure Order Pickup Tokens & Real Scannable QR Pass**:
   - Added `pickupToken` (`@unique`) and `customerEmail` fields to `Order` in `prisma/schema.prisma`.
   - Protected `GET /api/orders/[id]` so it requires either a matching `?token=<pickupToken>` query parameter or an authenticated admin session (`403` otherwise).
   - Replaced the static decorative SVG in the Digital Pickup Pass with a real scannable QR code (`qrcode` package via `OrderQrCode.tsx`) on both `/orders` and the `/checkout` confirmation screen.
3. **Server-Side Price & Stock Verification**:
   - `POST /api/orders` now looks up every requested product in PostgreSQL, verifies `inStock === true`, rejects unavailable/sold-out items (`409`), and calculates `subtotal`, 50% `depositAmount`, and `balanceDue` on the server (ignoring client-submitted prices/totals).
   - Removed mock credit card fields from `/checkout` in favor of counter/pickup pre-order options until online card processing is wired.
4. **Automated Unit Tests**:
   - Added Vitest (`npm test`) covering order item normalization, server-side pricing/stock checks, ID/number validation, and production admin auth behavior.

---

## 2. Files Created & Modified

### Created Files
| File | Purpose |
| :--- | :--- |
| `proxy.ts` | Next.js 16 request proxy protecting admin pages (`/admin`, `/add-product`) and admin APIs (`/api/products` writes, `/api/orders` list/mutations) |
| `lib/validation.ts` | Shared `parsePositiveIntId`, `parseNonNegativeNumber`, and `isPrismaNotFoundError` helpers |
| `lib/admin-auth.ts` | Env credential resolution (fail-closed in prod), timing-safe comparison, and HMAC-SHA256 session token helpers |
| `lib/order-pricing.ts` | Server-side line-item normalization and catalog-backed `subtotal` / `depositAmount` / `balanceDue` calculation |
| `app/admin/login/page.tsx` | Staff sign-in UI redirecting to `/admin` (or `next` query path) |
| `app/api/admin/login/route.ts` | Authenticates admin credentials and sets `HttpOnly` session cookie |
| `app/api/admin/logout/route.ts` | Clears admin session cookie |
| `app/components/OrderQrCode.tsx` | Client component rendering scannable QR codes via `qrcode` |
| `tests/order-pricing.test.ts` | Unit tests for order pricing, stock rejection, and validation helpers |
| `tests/admin-auth.test.ts` | Unit tests for fail-closed production auth and HMAC session verification |
| `PROJECT_LOG.md` | This project log and roadmap report |

### Key Modified Files
| File | Summary of Changes |
| :--- | :--- |
| `prisma/schema.prisma` | Switched to `postgresql`; added `pickupToken` and `customerEmail` to `Order` |
| `package.json` | Added `postinstall` (`prisma generate`), updated `build`, added `test` (`vitest run`), installed `qrcode`, `@types/qrcode`, `vitest` |
| `tsconfig.json` | Added `"typeRoots": ["./node_modules/@types"]` |
| `app/product/[id]/page.tsx` | Validated route `id` with `parsePositiveIntId` before querying Prisma |
| `app/api/products/route.ts` | Validated `POST` inputs and persisted `popular` |
| `app/api/products/[id]/route.ts` | Validated IDs, prices, and non-empty fields on `PATCH` / `DELETE` |
| `app/api/orders/route.ts` | Added server-side price/stock verification and `pickupToken` generation on `POST` |
| `app/api/orders/[id]/route.ts` | Added ID/status validation and `pickupToken` / admin authorization on `GET` |
| `app/checkout/page.tsx` | Removed mock card inputs, sent `customerEmail` + item IDs/quantities, added inline error display and confirmation QR pass |
| `app/orders/page.tsx` | Passed `?token=` when syncing order status and rendered real `<OrderQrCode />` in the pickup pass modal |
| `app/admin/page.tsx` | Added **Sign Out** button |
| `app/components/Navbar.tsx` | Switched `/admin` links from `<Link>` to `<a>` to prevent background prefetching |

---

## 3. Verification Status (Latest Run)
- `npm test` — **Passed** (2 test files, 8/8 tests)
- `npx tsc --noEmit` — **Passed** (0 errors)
- `npm run lint` — **Passed** (0 errors, 0 warnings)
- `npm run build` — **Passed** (all 13 routes + Proxy compiled)
- **Live Vercel Production Checks** (`https://bakery-frontend-delta.vercel.app`):
  - `GET /` and `GET /api/products` → `200` (6 seeded items from Prisma Postgres)
  - `GET /admin/login` → `200`; unauthenticated `GET /admin` → `307` redirect
  - `POST /api/orders` with tampered `total` → ignored client total and computed server deposit (`4.5`) with `pickupToken`
  - `GET /api/orders/[id]` without token → `403`; with `?token=...` → `200`

---

## 4. Next Things to Develop (Roadmap)

### High Priority (Real-World Commerce & Operations)
1. **Online Payments with Stripe Checkout + Webhooks**
   - Install Stripe via Vercel Marketplace (`vercel integration add stripe` or Stripe SDK).
   - Create `POST /api/checkout/session` to create a Stripe Checkout Session for the 50% deposit using server-verified prices.
   - Add `paymentStatus` (`PENDING`, `DEPOSIT_PAID`, `PAID`, `REFUNDED`) and `stripeSessionId` to `Order` in `prisma/schema.prisma`.
   - Implement `POST /api/webhooks/stripe` to verify webhook signatures and mark orders paid/confirmed only after Stripe confirms payment.
2. **Transactional Email & SMS Notifications (Resend)**
   - Connect Resend via Vercel Marketplace.
   - Send order confirmation emails with pickup time, deposit summary, and tracking link (`/orders`).
   - Trigger "Order Ready for Pickup" emails when an admin marks an order `Ready` in `/admin`.
3. **Go Public on Vercel**
   - Disable **Deployment Protection** (`vercel_authentication`) in Vercel Project Settings when ready for public customer traffic.
   - Connect a custom domain (optional) and set production `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` to your preferred values.

### Medium Priority (Scale, Media & Customer Experience)
4. **Product Image Uploads (Vercel Blob)**
   - Replace manual image URLs/local presets in `/admin` and `/add-product` with direct image uploads using `@vercel/blob`.
5. **Admin QR Scanner / Order Lookup Verification**
   - Add a quick QR scan or token lookup view in `/admin` so counter staff can scan a customer's pickup pass QR code and verify the order + remaining balance at pickup.
6. **Customer Accounts or Magic-Link Order History**
   - Allow customers to view all past orders across devices by email (instead of relying solely on `localStorage`), or send a direct tracking URL containing `orderId` + `pickupToken`.
7. **End-to-End (E2E) Testing & CI**
   - Add Playwright E2E tests covering cart → checkout → order tracking → admin login → status updates, and run `npm test`, `npm run lint`, and `npm run build` in GitHub Actions before deployment.
