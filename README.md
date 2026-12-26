# SVS Mart — grocery e-commerce website

[![Netlify Status](https://api.netlify.com/api/v1/badges/8858f732-77bf-41f5-bdeb-1656c85be7f9/deploy-status)](https://app.netlify.com/projects/svs-mart/deploys)

Live site: https://svs-mart.netlify.app · Admin: https://svs-mart.netlify.app/admin/ · Preview: https://preview--svs-mart.netlify.app

Desktop-first grocery store built with **Next.js 14 (App Router) + TypeScript + Tailwind CSS**.
All branding, artwork (SVG product illustrations), icons and copy are original.

## What's included

| Area | Pages / features |
|---|---|
| Storefront | Home (hero slider, promo cards, category grids, Best Sellers & Today's Offers rows, trust strip), All Categories, Category listing (sidebar filters, sort, pagination), Search, Offers, Product detail (gallery + hover zoom, pack sizes, tabs, similar products) |
| Shopping | Cart (line items, free-delivery progress bar), 4-step Checkout (Address → Slot → Payment COD/UPI → Review), Order confirmation |
| Customer | Phone OTP / email login, Account (Profile, My Orders with tracking + reorder/cancel, Addresses, Wishlist, Delete Account) |
| Special | Location dialog on first visit (detect / search area or pincode), **Upload My List** (photo of handwritten list → admin) |
| Content | About, Help/FAQ, Contact (form + map), Privacy, Terms, Refund & Cancellation |
| Admin `/admin` | Dashboard (revenue, open orders, new lists, low stock, top products), Orders (status updates, CSV export), Products & Stock (inline price/stock/best-seller edits), Uploaded Lists, Delivery fees & areas |

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export to ./out
npm start          # serve ./out
```

Demo mode: everything (cart, orders, lists, admin edits) is stored in the browser's localStorage,
so the site works with no backend. Demo OTP code is `123456`.

## Folder structure

```
app/
  layout.tsx                 root layout, fonts, StoreProvider
  (store)/                   storefront (header + footer)
    page.tsx                 home
    categories/              all categories
    category/[slug]/         listing per subcategory
    product/[slug]/          product detail
    search/  offers/  cart/  checkout/  order-confirmation/
    upload-list/  login/  account/
    [page]/                  about, help, contact, privacy, terms, refund-policy
  admin/                     admin dashboard
components/                  Header, Footer, LocationModal, HeroSlider, Listing, ProductCard, PackArt, Icons…
lib/
  site.ts                    store name, address, phone, hours, delivery areas & slots  ← edit first
  data.ts                    category groups, categories, 55 sample products
  content.ts                 policy & FAQ text
  store.tsx                  client state (cart, wishlist, orders, lists, settings)
supabase/schema.sql          production database schema with Row Level Security
```

## Make it yours

1. **Business details**: edit `lib/site.ts` (address, phone, email, hours, fees, delivery areas).
2. **Catalogue**: edit `lib/data.ts`, or move to the Supabase `products` table (below). All brands in the sample data are fictional.
3. **Product images**: the `PackArt` component draws original illustrations. Replace them with your own product photos (taken by you or supplied by the brand under your reseller agreement), stored in Supabase Storage, and render `<img src={product.image_urls[0]}>` in `ProductCard` / product page.
4. **Policies**: review `lib/content.ts` with your legal advisor.

## Going to production (Supabase + Razorpay)

1. Create a Supabase project → SQL editor → run `supabase/schema.sql`.
2. Create Storage buckets: `products` (public) and `lists` (private).
3. Enable **Phone Auth** (with an SMS provider such as Twilio/MSG91) and Email OTP.
4. `npm i @supabase/supabase-js` and add `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...      # server only
   RAZORPAY_KEY_ID=...
   RAZORPAY_KEY_SECRET=...            # server only
   ```
5. Replace the actions in `lib/store.tsx` with Supabase calls (each action has a comment where the call goes):
   - products/categories → `select` from `products`, `categories`
   - login → `supabase.auth.signInWithOtp({ phone })` + `verifyOtp`
   - addList → upload to Storage `lists/` then insert `grocery_lists`
   - placeOrder → call a server route that recalculates prices, creates a Razorpay order for UPI, verifies the payment signature, then inserts `orders` + `order_items`
6. Protect `/admin` with a check on `profiles.is_admin`.
7. Remove `output: 'export'` from `next.config.mjs` once you add API routes / server actions.

## Admin login

`/admin` is protected by a Netlify Edge Function (`netlify/edge-functions/admin-auth.ts`) using a username and password checked on Netlify's servers. Set `ADMIN_USER` and `ADMIN_PASSWORD` (mark it secret) in Netlify → Project configuration → Environment variables, then redeploy. Without them the admin page stays locked.

## Single-page build (one HTML file + JS + CSS)

`npm run build:spa` writes `dist-spa/` (index.html, app.js, app.css) with hash-based routes (`#product-toor-dal-1-kg`, `#cart`, `#admin`). Use it for hosts that can only serve one page, such as a Claude artifact link. For your real domain, use the normal Next.js build below.

## Deploy

- **Vercel**: import the repo → framework Next.js → add env vars → deploy.
- **AWS Amplify Hosting**: connect repo → build `npm run build` → (static export) artifacts dir `out`.
- **S3 + CloudFront** (static export): `npm run build && aws s3 sync out/ s3://your-bucket --delete`, CloudFront default root `index.html`, enable a CloudFront Function to append `index.html` to directory paths.

## Performance & SEO

Static pre-rendering for every category and product page, per-page titles/descriptions, clean URLs
(`/category/[slug]/`, `/product/[slug]/`), SVG artwork (no heavy images), keyboard-accessible controls and labelled form fields.
Set your production domain in `app/sitemap.ts` and `app/robots.ts` before launch.
