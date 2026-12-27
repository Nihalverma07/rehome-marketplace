# Rehome — a marketplace for pre-loved things

Rehome is a full-stack website for buying and selling old items. Sellers can publish a listing in minutes, buyers can search and filter finds, save favourites and message sellers. Every listing and inquiry is stored in MySQL.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19.3.1, Vite 8.4.6, React Router 7.18.8, Lucide icons |
| Backend | Java 27, Spring Boot 4.2.1, Spring Web MVC, Spring Data JPA, Bean Validation |
| Build | Maven 3.10.2, npm 11.21.3, Node 26.15.1 LTS |
| Database | MySQL 26.10 (also works with MySQL 8.4 LTS) and MySQL Workbench |

## What you can do

- **Home page:** hero search, category shortcuts, featured listings and a "how selling works" guide.
- **Shop:** search by title, description or category; filter by category; sort by newest or price; shareable URL filters.
- **Listing page:** large photo, condition, price and savings, seller card, view count, related finds.
- **Message seller:** validated inquiry form saved to the `inquiries` table.
- **Sell an item:** validated listing form with live preview and sample photos; new listings are saved to MySQL and appear in the shop immediately.
- **Saved items:** heart any listing; the shortlist is kept in the browser.
- Responsive layout for desktop, tablet and mobile, with loading, empty and error states.

## Project structure

```text
.
├── backend/                  Spring Boot REST API
│   ├── src/main/java/com/rehome/marketplace/
│   │   ├── config/           CORS, seed data
│   │   ├── listing/          Listing + Inquiry entities, repository, service, controller
│   │   └── common/           API error handling
│   ├── src/main/resources/application.properties
│   └── pom.xml
├── frontend/                 React + Vite single-page app
│   ├── public/items/         Product photos (downloaded by npm install)
│   └── src/
│       ├── components/       Header, Footer, listing cards and grid
│       ├── context/          Saved items context (localStorage)
│       └── pages/            Home, Shop, Item detail, Sell, Saved, Not found
├── database/schema.sql       Database, user, tables and indexes for MySQL Workbench
└── README.md
```

## Run locally

### 1. Set up MySQL and MySQL Workbench

Install MySQL 8.4+ (MySQL 26.x also works) and MySQL Workbench. Then either:

- Open `database/schema.sql` in MySQL Workbench, connected as an admin user (for example `root`), and run the whole script; or
- Run it from a terminal: `mysql -u root -p < database/schema.sql`

The script creates:

| Setting | Value |
| --- | --- |
| Host | `127.0.0.1` (or `localhost`) |
| Port | `3306` |
| Database | `rehome` |
| Username | `rehome` |
| Password | `rehome_dev` (local development only) |

In MySQL Workbench, create a connection with those values. The tables `listings` and `inquiries` are created by the script. Spring Boot also keeps the schema up to date with `ddl-auto=update`.

The API seeds 12 sample listings on the first start when the `listings` table is empty.

### 2. Start the backend

Install Maven 3.9+ and run:

```bash
cd backend
mvn spring-boot:run
```

The API runs at **http://localhost:8080**. Health check: `http://localhost:8080/actuator/health`.

To use different database credentials, set environment variables before starting:

| Variable | Default |
| --- | --- |
| `DB_URL` | `jdbc:mysql://localhost:3306/rehome?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC` |
| `DB_USERNAME` | `rehome` |
| `DB_PASSWORD` | `rehome_dev` |
| `SERVER_PORT` | `8080` |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173` |

Do not use the default development password in production.

### 3. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

`npm install` also downloads the demo product photos into `frontend/public/items`.

Open **http://localhost:5173**.

Vite proxies `/api` requests to `http://127.0.0.1:8080`. For a separate API host, create `frontend/.env.local` with `VITE_API_URL=https://your-api-host`.

Production build: `npm run build` (output in `frontend/dist`).

## REST API

Base URL: `http://localhost:8080/api`

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/listings?search=&category=&sort=&featured=` | Search available listings. `sort`: `newest`, `price-asc`, `price-desc`. |
| `GET` | `/listings/{id}` | Get one listing and count a view. |
| `POST` | `/listings` | Create a listing. Returns `201`. |
| `POST` | `/listings/{id}/inquiries` | Send a message to the seller. Returns `201`. |

Example: create a listing

```bash
curl -X POST http://localhost:8080/api/listings \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Walnut side table",
    "description": "A sturdy walnut side table with two drawers and only light wear.",
    "price": 75,
    "originalPrice": 160,
    "category": "Furniture",
    "condition": "Good",
    "location": "Austin, TX",
    "imageUrl": "/items/chair.jpg",
    "sellerName": "Alex Morgan",
    "sellerEmail": "alex@example.com"
  }'
```

Validation errors return `400` with `{ "message": "...", "errors": { "field": "reason" } }`. Seller emails are stored in MySQL but never returned by the API.

## Notes

- Product photos in `frontend/public/items` are from Unsplash. The `postinstall` script (`frontend/scripts/fetch-images.mjs`) downloads them automatically during `npm install`, so the site serves them locally at runtime. The folder is not committed to keep the repository small.
- Saved items use `localStorage`; there is no login or payment flow.
- Demo seller emails use `example.com`; inquiries are saved in MySQL and are not emailed.
