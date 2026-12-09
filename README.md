# E-Commerce Store

A React storefront backed by [FakeStoreAPI](https://fakestoreapi.com) with a persistent cart and a simulated checkout.

## Features
- Products fetched from FakeStoreAPI, with loading skeletons and a retry on error
- Responsive cards: image, price, star rating and review count
- Search and category filtering
- Slide-out cart drawer: add, remove, change quantity (Esc closes it)
- Subtotal, 8% tax, shipping ($5.99, free from $100), total, all calculated in integer cents
- Cart persisted in `localStorage` (validated on load)
- Simulated checkout and order confirmation (no real payments or card fields)

## Tech stack
React 19, Vite, plain CSS, Node test runner, Nginx, Docker, GitHub Actions.

## Structure
```
ecommerce-store/
├── src/ main.jsx, App.jsx, CartDrawer.jsx, cart.js (pure logic), api.js, styles.css
├── test/cart.test.js
├── Dockerfile (multi-stage), nginx.conf, docker-compose.yml
├── netlify.toml, .env.example, .gitignore, .dockerignore
```

## Local setup
```bash
cd ecommerce-store
cp .env.example .env
npm install
npm test
npm run dev        # http://localhost:5173
```

## Environment variables
`VITE_API_URL` and `VITE_TAX_RATE` are baked into the public bundle at build time. They are configuration, not secrets. FakeStoreAPI needs no key.

## Docker
```bash
docker compose up --build   # http://localhost:8081, health: /health
```

## CI/CD
`.github/workflows/ecommerce-store.yml` runs on changes to `ecommerce-store/`: `npm ci`, tests, production build, Docker image build, then a `/health` smoke test on the running container.

## Deployment (free)
Netlify: import the repo, base directory `ecommerce-store`. `netlify.toml` sets the build command, `dist` publish directory and SPA redirect.

## Screenshots
![Store](docs/store.png) ![Cart](docs/cart.png) ![Mobile](docs/mobile.png)
