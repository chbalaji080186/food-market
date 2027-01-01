# SVS Mart — grocery e-commerce website

[![Netlify Status](https://api.netlify.com/api/v1/badges/8858f732-77bf-41f5-bdeb-1656c85be7f9/deploy-status)](https://app.netlify.com/projects/svs-mart/deploys)

| | URL |
|---|---|
| Live shop | https://svs-mart.netlify.app |
| Admin (login required) | https://svs-mart.netlify.app/admin/ |
| Preview (review changes before going live) | https://preview--svs-mart.netlify.app |
| Netlify project | https://app.netlify.com/projects/svs-mart |

Desktop-first grocery store (with phone and tablet layouts) built with **Next.js 14 (static export) + TypeScript + Tailwind CSS**, hosted on **Netlify** (free plan) with **Netlify Functions**, **Netlify Blobs** and an **Edge Function** for the admin login.

---

## Versions

Every deployment to the live shop gets a version number and an entry here, newest first. The same number is in `package.json`.

### 2.1.0 (not live yet)

- Customers sign in with a one-time code sent to their email. This replaces the demo sign-in that showed everyone the code 123456.
- Profile, addresses, wishlist and orders are saved to the account, so they appear on every device after signing in.
- Each customer sees only their own orders, and signing out removes their details from that browser.
- New **Customers** page in the admin: contact details, addresses, sign-up date, last sign-in, orders and total spent, with CSV export. Guests are listed separately by mobile number.
- Updated the Privacy Policy and Terms to cover sign-in emails and the sign-in cookie.

### 2.0.3 (1 January 2027)

- Each customer on a shared phone or computer now sees only their own orders, addresses, wishlist and cart.
- Orders are accepted only for pincodes in the delivery areas set in the admin.
- Delivery times that have already started are no longer offered. Express is offered from 8:00 AM to 8:30 PM.
- Removed UPI from checkout until real online payments are connected. Customers pay by cash or UPI QR on delivery.

### 2.0.2 (1 January 2027)

- Removed the line "The same price online as on our shelves" from the About page.
- Changed "Same prices as the store" to "Wholesale prices" on the Upload list page.

### 2.0.1 (1 January 2027)

- Replaced three home page banner photos that showed other companies' brands with unbranded, free-licence photos.
- Updated the About page: 6 years of wholesale supply, now direct to customers.
- Credited the new photos on the photo credits page.
- Started this release log.

### 2.0.0 (1 January 2027)

- Redesigned every shop page, with desktop, tablet and phone layouts.
- Replaced the home page slider with two fixed banners, and grouped products by department.
- Kept the main button on screen on phones in the product, cart and checkout pages.
- Added navy and red from the logo alongside the green.
- Moved the delivery area choice to the top of the page, so the pop-up no longer opens by itself.
- Added design skills for Claude Code under `.claude/`.

### 1.0.0

- The shop as it was before the redesign.

---

## Architecture

```
 Customer / Admin browser
        │
        ▼
 ┌───────────────────────────── Netlify ─────────────────────────────┐
 │                                                                   │
 │  Static site (/out)          Edge Function            Functions   │
 │  pages, JS, CSS, banners ──▶ admin-auth.ts  ───────▶  /admin/api/*│
 │                              (login for /admin/*)                 │
 │                                                                   │
 │                              Functions (public): /api/*           │
 │                                     │                             │
 │                                     ▼                             │
 │                     Netlify Blobs store                           │
 │          "catalog" (production) · "catalog-preview" (previews)    │
 │  products · photos · price/stock edits · orders · lists · settings│
 └───────────────────────────────────────────────────────────────────┘
        ▲
        │ every push to GitHub triggers a build
 GitHub: chbalaji080186/food-market   (main → live, preview → preview)
```

### Where data lives

| Data | Stored in |
|---|---|
| 55 built-in products, photo links, page text | Code in this repo (`lib/data.ts`, `lib/images.ts`, `lib/content.ts`) |
| Products added in the admin + their photos | Netlify Blobs |
| Price / stock / best-seller edits | Netlify Blobs |
| Customer orders and order status | Netlify Blobs (customer keeps a private token to see their order) |
| Uploaded grocery lists + photos | Netlify Blobs |
| Delivery fee, free-delivery threshold, delivery areas | Netlify Blobs |
| Customer accounts: profile, addresses, wishlist, sign-in sessions | Netlify Blobs (keys starting `auth/`) |
| Cart, and a guest's wishlist, addresses and orders | Customer's own browser (localStorage) |

Production and preview use **separate** Blobs stores, so testing on the preview never touches live data.

---

## Features

- **Storefront:** location picker, home banners, category aisles, best sellers and offers, search and filters, product pages, cart, 4-step checkout (Cash on Delivery), order confirmation.
- **Customer account:** sign-in with a one-time email code, My Orders with live status, cancel while "Placed", addresses, wishlist, delete account.
- **Upload My List:** customers send a photo of their grocery list; it appears in the admin.
- **Admin (`/admin/`):** dashboard, all orders with status updates and CSV export, customer list with details, add/delete products with photo upload, price/stock edits, uploaded lists, delivery fees and areas.
- **Pages:** About, Help/FAQ, Contact, Privacy, Terms, Refund & Cancellation, Photo credits.

---

## Netlify setup (already done — for reference or a fresh setup)

1. **Create the project and link GitHub**
   Netlify → *Add new project → Import an existing project → GitHub* → `chbalaji080186/food-market`.
   Build settings come from `netlify.toml`:
   - Build command: `npm run build`
   - Publish directory: `out`
   - Functions directory: `netlify/functions` (auto-detected)
   - Edge functions: `netlify/edge-functions` (auto-detected)

2. **Branches** — *Project configuration → Build & deploy → Branches and deploy contexts*
   - Production branch: `main`
   - Branch deploys: **Let me add individual branches** → `preview`

3. **Environment variables** — *Project configuration → Environment variables*

   | Key | Value | Contexts |
   |---|---|---|
   | `ADMIN_USER` | admin username (e.g. `administrator`) | All |
   | `ADMIN_PASSWORD` | strong password — tick **Contains secret values** | **Production** and **Branch deploys** |
   | `RESEND_API_KEY` | key from resend.com with **Sending access** — tick **Contains secret values** | **Production** and **Branch deploys** |

   Secret variables need a value for each context you use; without `ADMIN_PASSWORD` the admin shows "Admin login is not configured" and stays locked.
   After changing a variable, **redeploy** for it to take effect.

4. **Sign-in emails** are sent by [Resend](https://resend.com) (free plan: 100 emails a day, 3,000 a month).
   - Add and verify the sending domain in Resend → *Domains*. The sender address is `signInFrom` in `lib/site.ts`.
   - The sending domain is `mail.balajich.com`. Its DNS is managed at Hostinger: `resend._domainkey.mail` (TXT), `send.mail` and `rsend.mail` (CNAME). Deleting them stops sign-in emails.
   - `RESEND_API_KEY` is set for branch deploys, so test sign-in on the preview branch address. The `deploy-preview-N` addresses have no key.
   - Without `RESEND_API_KEY` nobody can sign in, and the sign-in page says so. Customers can still order as guests.
   - If sign-in says "not ready yet" on one site only, that site's box for `RESEND_API_KEY` is empty in Netlify: **Production** is the live shop, **Branch deploys** is the preview. Fill it in, then redeploy.

5. **Netlify Blobs** needs no setup — it is created automatically on first use.

6. **Site name / domain**
   - Rename: *Project configuration → General → Change project name* (currently `svs-mart`).
   - Own domain (e.g. `svsmart.in`): *Domain management → Add a domain*, then point DNS as Netlify instructs. HTTPS is automatic.

---

## Deployment workflow

```
 1. Change code ──▶ commit ──▶ push to branch "preview"
                                     │
                     Netlify builds https://preview--svs-mart.netlify.app
                                     │
 2. Review the preview (uses the test data store "catalog-preview")
                                     │
 3. Approve ──▶ merge preview into main ──▶ push main
                                     │
                     Netlify builds https://svs-mart.netlify.app (live)
```

### Commands

```bash
# 1. Work on the preview branch
git checkout preview
git pull origin preview
git merge main                 # start from what is live
# ...edit files...
npm run build                  # make sure it builds
git add -A
git commit -m "Describe the change"
git push origin preview        # → preview--svs-mart.netlify.app

# 2. After review, publish live
git checkout main
git pull origin main
git merge --ff-only preview
git push origin main           # → svs-mart.netlify.app
```

- Watch builds: https://app.netlify.com/projects/svs-mart/deploys (a build takes about 1–2 minutes).
- A **failed build never goes live** — the previous version keeps running.
- **Undo a bad change:** `git revert <commit>` on `main` and push; Netlify deploys the fixed version.
- **Redeploy without code changes** (e.g. after changing an environment variable):
  `git commit --allow-empty -m "Redeploy" && git push origin main`, or *Deploys → Trigger deploy* in Netlify.

---

## Run locally

```bash
npm install
npm run dev            # http://localhost:3000 — pages only; without functions the site runs in browser-only demo mode
npm run build          # static export to ./out
```

To run the **functions and Blobs locally** too, use the Netlify CLI:

```bash
npm install -g netlify-cli
netlify login
netlify link           # choose the svs-mart project
netlify dev            # site + functions + edge function at http://localhost:8888
```

---

## Folder structure

```
app/
  (store)/                 storefront pages (home, category, product, item, search, cart,
                           checkout, account, upload-list, about/help/…, photo-credits)
  admin/                   admin dashboard
components/                Header, TabBar, Footer, Logo, HomeBanners, ProductCard, ProductImage, Listing…
lib/
  site.ts                  store name, address, phone, hours, default fees & areas
  data.ts                  categories and built-in products
  images.ts                Unsplash photo for each built-in product
  content.ts               policy & FAQ text
  store.tsx                client state + calls to the /api functions
netlify/
  edge-functions/admin-auth.ts   login for /admin/* (checks ADMIN_USER / ADMIN_PASSWORD)
  functions/catalog.mts          GET  /api/catalog            products added in admin + edits
  functions/product-image.mts    GET  /api/image/:id          uploaded product photos
  functions/store-api.mts        GET  /api/settings · POST /api/orders, /api/orders/status, /api/lists
  functions/auth-start.mts       POST /api/auth/start         emails a sign-in code
  functions/auth-api.mts         /api/auth/*                  check the code, account data, sign out, delete
  functions/auth-cleanup.mts     daily: removes expired codes and sessions
  functions/admin-catalog.mts    POST /admin/api/catalog      add/delete products, price/stock edits
  functions/admin-api.mts        /admin/api/orders, /admin/api/customers, /admin/api/lists, /admin/api/settings, list photos
  lib/auth.mts                   codes, sessions and accounts
  lib/shared.mts                 shared helpers (Blobs store, auth check, server-side prices)
public/
  brand/                   SVS Mart logo and icon
  banners/                 main home page banner photo
spa/                       single-page build for the Claude artifact preview (npm run build:spa)
netlify.toml               Netlify build settings
```

---

## Customising

- **Store details:** `lib/site.ts` (address, phone, email, hours). Fees and delivery areas are managed live from *Admin → Delivery & Banners*.
- **Logo / icon:** replace the files in `public/brand/` (keep the same names).
- **Banners:** the main photo is `public/banners/fresh-produce.jpg` and the other three are in `BANNER_PHOTOS` (`lib/images.ts`); the text is in `components/HomeBanners.tsx` and `app/(store)/page.tsx`.
- **Products:** add from *Admin → Products & Stock*; built-in ones are in `lib/data.ts`.
- **Policies:** `lib/content.ts` — review with a legal advisor before launch.
- **SEO:** set your domain in `app/sitemap.ts` and `app/robots.ts`.

## Not done yet

- **Real online payments:** checkout offers Cash on Delivery only. Add Razorpay (server-side order creation and signature check in a Netlify Function) before taking online payments.

## Credits

Product photos from [Unsplash](https://unsplash.com/license) — see `/photo-credits/`. Logo © SVS Mart.
