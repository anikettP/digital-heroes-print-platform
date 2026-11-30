# Digital Heroes Print Platform

An MVP custom web-to-print platform built from the Level 2 assignment PRD. It uses a Next.js customer storefront and a Spring Boot backend, packaged with Docker.

## Live Deployment

- Customer storefront: https://frontend-roan-delta-yin9ya7p5c.vercel.app
- Production dashboard: https://frontend-roan-delta-yin9ya7p5c.vercel.app/admin
- Spring Boot API: https://digital-heroes-api-production-01de2bff.up.railway.app/api/products

## What works now

- Six seeded, parameter-driven print divisions.
- Instant, VAT-inclusive price quotes with 100 and 500 unit volume discounts.
- Test order capture linked to the backend.
- Internal order list endpoints, proof-approval gate, and production status workflow.
- Responsive boutique-industrial storefront.
- Docker Compose setup and GitHub Actions build verification.

## Screenshots

### Customer storefront

![Customer storefront](docs/screenshots/storefront.png)

### Production dashboard

![Production dashboard](docs/screenshots/admin-dashboard.png)

## Architecture

| Area | Technology | Purpose |
| --- | --- | --- |
| Customer storefront | Next.js, React, Tailwind CSS | Catalogue and pricing workflow |
| API | Java 17, Spring Boot | Business logic and workflow API |
| Database (development) | H2 | Local persistent order/product data |
| Containers | Docker Compose | Repeatable local delivery |

Spring Boot replaces the PRD's recommended Node.js backend. It is an equivalent choice for structured API design, secure role-based workflows, and server-side print-file processing.

## Run with Docker

```bash
docker compose up --build
```

Open `http://localhost:3000`. The API is available at `http://localhost:8080/api/products`.

To stop services:

```bash
docker compose down
```

## Run locally

Start the API:

```bash
cd backend
mvn spring-boot:run
```

Start the storefront in a second terminal:

```bash
cd frontend
npm.cmd install
npm.cmd run dev
```

## API endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/products` | Catalogue divisions |
| POST | `/api/pricing/quote` | Live price calculation |
| POST | `/api/orders` | Capture a new order |
| GET | `/api/orders` | Internal order list |
| PATCH | `/api/orders/{id}/proof-approval` | Approve a proof |
| PATCH | `/api/orders/{id}/status?status=PRODUCTION` | Advance workflow; requires proof approval |

## Before submission

The next implementation stages are server-side authentication/roles, Supabase/PostgreSQL order storage, Stripe checkout, a constrained browser designer, proof-version storage, production PDF/PNG and CSV generation, and customer/admin dashboards. Add real deployment secrets only through environment variables; never commit them.

## Customer authentication

Customer sign-up and login use Supabase Auth. Create a Supabase project, then add these environment variables in `frontend/.env.local` for local development and in the Vercel project settings for production:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

In Supabase **Authentication → URL Configuration**, add the Vercel URL and `http://localhost:3000` as redirect URLs. The anon key is designed for browser use; never expose the Supabase service-role key. The storefront requires sign-in before creating an order and uses the account email.

## Deployment note

Vercel can host the Next.js storefront, but it cannot host this long-running Spring Boot API directly. A working public deployment needs two services:

1. Deploy `backend/` to a Java-capable host such as Render, Railway, Fly.io, or AWS.
2. Deploy `frontend/` to Vercel with `NEXT_PUBLIC_API_URL` set to the public API URL followed by `/api`.

Do not deploy the frontend until the API URL exists; otherwise product, pricing, and order calls will point to `localhost` for visitors and fail.

## GitHub

Create an empty GitHub repository, then run:

```bash
git init
git add .
git commit -m "Initial Digital Heroes print platform"
git branch -M main
git remote add origin <YOUR_GITHUB_REPOSITORY_URL>
git push -u origin main
```

The included GitHub Actions workflow checks both the backend tests and the frontend production build on every push and pull request.
