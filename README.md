# 🩸 Red Thread — Client
 
Web app for **Red Thread**, a blood donation community connecting donors with people who need blood.
 
- **Live site:** https://redthread-client-rubaeitferdous.vercel.app
- **Server repository:** https://github.com/rubaeitferdous/RedThread_server
 
## Features
 
- Email and password accounts with Better Auth
- Public pages for donor search and pending donation requests
- Printable donor search results (save as PDF)
- Dashboard for creating and managing donation requests
- Profile editing with avatar upload (ImageBB)
- User management for admins, request management for staff
- Request-status charts and funding totals
- Stripe Checkout funding and funding history
- Blood donation chat assistant
- Responsive layout
 
## Roles
 
| Role | Can do |
| --- | --- |
| Donor (default) | Manage profile and own requests, accept open requests |
| Volunteer | View and filter all requests, change their status |
| Admin | Manage users and all requests, view statistics |
 
## Tech stack
 
Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, DaisyUI, Better Auth, MongoDB, JSON Web Token.

Key npm packages: `next`, `react`, `react-dom`, `better-auth`, `@better-auth/mongo-adapter`, `mongodb`, `jsonwebtoken`, `tailwindcss`, and `daisyui`.
 
## Getting started
 
### Prerequisites
 
- Node.js 20.19 or later
- A MongoDB database
- The [Red Thread API](https://github.com/rubaeitferdous/RedThread_server) running
- An [ImageBB](https://api.imgbb.com) API key for avatar uploads
 
### Installation
 
```bash
git clone https://github.com/rubaeitferdous/RedThread_client.git
cd RedThread_client
npm install
cp .env.example .env.local   # PowerShell: Copy-Item .env.example .env.local
npm run dev
```
 
Open `http://localhost:3000`.
 
### Environment variables
 
| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | API base URL, e.g. `http://localhost:4000` |
| `NEXT_PUBLIC_SITE_URL` | This app's URL |
| `NEXT_PUBLIC_IMAGEBB_API_KEY` | ImageBB upload key (visible in the browser) |
| `BETTER_AUTH_URL` | This app's URL |
| `BETTER_AUTH_SECRET` | Long random secret |
| `MONGODB_URI` | MongoDB connection string |
| `MONGODB_DB` | Database name, e.g. `redthread` |
| `JWT_SECRET` | Must match the server's `JWT_SECRET` |
 
Never add the `NEXT_PUBLIC_` prefix to secrets.
 
### Scripts
 
| Command | Description |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Run the production build |
| `npm run lint` | Lint the code |
 
## Routes
 
| Route | Access | Page |
| --- | --- | --- |
| `/` | Public | Landing page |
| `/search` | Public | Donor search |
| `/donation-requests` | Public | Pending requests |
| `/donation-requests/[id]` | Signed in | Request details and donate |
| `/login`, `/register` | Public | Authentication |
| `/funding` | Signed in | Funding and history |
| `/dashboard` | Signed in | Overview |
| `/dashboard/profile` | Signed in | Profile |
| `/dashboard/my-donation-requests` | Donor, Admin | Own requests |
| `/dashboard/create-donation-request` | Donor, Admin | New request |
| `/dashboard/donation-requests/[id]` | Signed in | Request details |
| `/dashboard/donation-requests/[id]/edit` | Signed in (API limits edits to owner or admin) | Edit request |
| `/dashboard/all-blood-donation-request` | Volunteer, Admin | All requests |
| `/dashboard/all-users` | Admin | User management |
 
## How authentication works
 
1. Better Auth creates a session stored in MongoDB.
2. `/api/token` checks the session and signs a 15-minute JWT.
3. The browser sends that token to the Express API.
4. The API verifies it and checks the user's role and status.
 
### Creating the first admin
 
New accounts are donors. To create the first admin, set `role: "admin"` on the account in both the Better Auth `user` collection and the API `users` collection. After that, role and blocked-status changes made in the admin panel are synchronized to both collections.
 
## Project structure
 
```text
proxy.ts          # Redirects signed-out visitors from /dashboard
src/
├── app/          # Pages and API routes
├── components/   # UI components
└── lib/          # Auth, API helpers and location data
```
 
## Credits
 
District and upazila data from [nuhil/bangladesh-geocode](https://github.com/nuhil/bangladesh-geocode) (MIT).
 
## Author
 
**S M Rubaeit Ferdus** — [@rubaeitferdous](https://github.com/rubaeitferdous)
 
