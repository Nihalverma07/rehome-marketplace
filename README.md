# Rehome — a marketplace for pre-loved things

Rehome is a full-stack website for buying and selling old items. Sellers can publish a listing in minutes, buyers can search and filter finds, save favourites and message sellers. Every listing and inquiry is stored in MySQL.

## What's new — scroll animations and interactive 3D

- **Scroll animations everywhere:** every home-page section, listing card, category tile, step card, form panel and page hero fades, slides or zooms in as you scroll (a shared `IntersectionObserver` in `frontend/src/hooks/useReveal.jsx`, styled in `frontend/src/styles/motion.css`). Cards stagger in with a small delay per column.
- **Interactive 3D models (Three.js):**
  - The home hero renders a cozy 3D living-room vignette — forest-green sofa with throw pillows, an arc floor lamp with a glowing bulb, a side table with vase and a little plant. It auto-rotates and you can drag to orbit it.
  - Every listing page shows an **interactive 3D preview of the item** (sofa, armchair, lamp, camera, headphones, bike, guitar, book stack, watch, photo bundle, jacket or gift box depending on the item). Drag to spin; click once, then scroll to zoom.
  - All models are built parametrically in `frontend/src/three/models.js` — no external 3D asset downloads. Three.js is code-split, so it only loads where a 3D stage is used.
- **More motion polish:** gradient scroll-progress bar at the top, back-to-top button, animated count-up stats band ("The rehome effect"), staggered hero entrance, floating "Drag to explore in 3D" chip.
- **Accessibility & performance:** everything honours `prefers-reduced-motion` (animations are skipped, content is always visible), 3D pauses rendering when off-screen, scroll listeners are rAF-throttled, one-finger page scrolling still works on touch devices.
- **Runs without the backend too:** when the Spring Boot API is unreachable, the frontend falls back to an in-memory demo catalogue (`frontend/src/data/demoListings.js`) with the same behaviour — searching, filtering, sorting, creating listings and sending inquiries all work, so the UI can be previewed without Java/MySQL.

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
│   │   └── common/           API error handling and SPA page forwarding
│   ├── src/main/resources/application.properties
│   └── pom.xml
├── frontend/                 React + Vite single-page app
│   ├── public/items/         Product photos
│   └── src/
│       ├── components/       Header, Footer, listing cards, grid, 3D stages (ThreeStage, HeroScene, ModelScene), scroll UI
│       ├── context/          Saved items context (localStorage)
│       ├── data/             Demo catalogue fallback (used when the API is unreachable)
│       ├── hooks/            useReveal scroll-animation hook
│       ├── three/            Parametric Three.js model builders
│       └── pages/            Home, Shop, Item detail, Sell, Saved, Not found
├── database/schema.sql       Database, user, tables and indexes for MySQL Workbench
├── Dockerfile                One-image build for the API, site and photos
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

Open **http://localhost:5173**.

Vite proxies `/api` requests to `http://127.0.0.1:8080`. For a separate API host, create `frontend/.env.local` with `VITE_API_URL=https://your-api-host`.

Production build: `npm run build` (output in `frontend/dist`).

## Deploy and share

### One production server

The production build can serve the React site, photos and API from one Spring Boot port:

```bash
cd frontend
npm install
npm run build
cd ../backend
mvn -DskipTests package
SPRING_WEB_RESOURCES_STATIC_LOCATIONS="file:$(cd ../frontend && pwd)/dist/" \
  java -jar target/rehome-api-1.0.0.jar --server.port=8081
```

Open **http://localhost:8081**. Spring Boot forwards `/shop`, `/sell`, `/saved` and `/items/{id}` to `index.html`, so page refresh and direct links work. On Windows PowerShell, use `file:C:/path/to/frontend/dist/` instead of the `$(pwd)` form.

A `Dockerfile` is included. It builds the frontend, backend and photos into one image:

```bash
docker build -t rehome .
docker run --rm -p 8080:8080 \
  -e DB_URL="jdbc:mysql://your-db-host:3306/rehome?useSSL=true&serverTimezone=UTC" \
  -e DB_USERNAME=rehome -e DB_PASSWORD=your_password rehome
```

The Docker image listens on `SERVER_PORT`, then `PORT`, then `8080`, so it works on hosts that assign a port. When running the jar directly, pass `--server.port=...` or set `SERVER_PORT`. For a separate frontend host, set `VITE_API_URL` at build time and add the frontend URL to `CORS_ALLOWED_ORIGINS`.

### Free public link for phone testing

With the one-port app running on port 8081, start a temporary public HTTPS tunnel on your computer:

| Tool | Command | Free limits |
| --- | --- | --- |
| Tunnelmole | `npx -y tunnelmole 8081` | No account, no warning page, random URL, 12-hour limit |
| Cloudflare Quick Tunnel | `cloudflared tunnel --url http://localhost:8081` | No account, random `trycloudflare.com` URL, no uptime guarantee |
| Serveo | `ssh -R 80:localhost:8081 serveo.net` | No account, random URL, free tunnels show a browser warning page |

Open the printed HTTPS link on any phone using mobile data. To add a scannable QR code, open `https://api.qrserver.com/v1/create-qr-code/?size=360x360&data=<your-public-url>` on the computer and scan it with the phone camera. On the same Wi-Fi, `http://<computer-LAN-IP>:8081` also works if Java is allowed through the firewall.

Tunnels only work while this computer, the database and the app stay on. For an always-on site, deploy the `Dockerfile` to a free host that supports Docker (for example Railway, Render, Koyeb or EthioDeploy), add a MySQL database, and set `DB_URL`, `DB_USERNAME` and `DB_PASSWORD`. Free tiers normally sleep after inactivity and have memory, storage and time limits.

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
