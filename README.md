# Red Thread — Client

Frontend for **Red Thread**, a blood donation community connecting donors with people who need blood.

## Key features

- Responsive Red Thread landing page based on the supplied v3 design reference.
- Next.js App Router with TypeScript, Tailwind CSS, DaisyUI, and the DM Sans/Fraunces type pairing.
- Better Auth email/password accounts, MongoDB-backed sessions, registration profile sync, and protected dashboard session checks.
- Separate API base URL and image upload key configured with environment variables.
- Private funding page with Stripe Checkout and funding-history table.
- Bangladesh district and upazila JSON data in `src/lib/data`, with upstream IDs retained for dependent location selectors.
- A floating blood-donation chat assistant with a visible medical-information disclaimer.

## Roles planned for the app

- **Donor:** manage a profile and own requests; respond to open donation requests.
- **Volunteer:** view and filter all requests; update request status only.
- **Admin:** manage users and all requests; view funding and request statistics.

## Run locally

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Live URL: [https://redthread-client-rubaeitferdous.vercel.app](https://redthread-client-rubaeitferdous.vercel.app).

The Next.js server requires `BETTER_AUTH_SECRET`, `MONGODB_URI`, and the same `JWT_SECRET` used by the API. These are server-side values; do not prefix them with `NEXT_PUBLIC_`. `NEXT_PUBLIC_IMAGEBB_API_KEY` is used for the browser image upload. The chat widget calls the Express API at `NEXT_PUBLIC_API_URL`; the Gemini key belongs only in the API server environment.

## Funding

The private `/funding` page lists recorded support and redirects to Stripe Checkout in USD. Stripe test card: `4242 4242 4242 4242`, with a future expiry, any three-digit CVC, and any postal code.

## Search and dashboard insights

The public `/search` page filters active donors by blood group, district, and upazila. Search results can be printed or saved as PDF from the browser. Admin and volunteer dashboards include SVG request-status charts and funding totals.

## Packages

Next.js, React, Better Auth, `@better-auth/mongo-adapter`, MongoDB driver, `jsonwebtoken`, Tailwind CSS, DaisyUI, TypeScript, and ESLint. Fonts: DM Sans and Fraunces via `next/font`.
