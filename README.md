# Shopping Cart

A responsive Astro shopping cart with a layered domain model, REST API, SQLite persistence, and a production Docker configuration.

## Architecture

```mermaid
flowchart LR
  UI[Astro cart UI] --> API[Astro API routes]
  API --> APP[Application use cases]
  APP --> DOMAIN[Domain entities and rules]
  APP --> REPO[Repository interfaces]
  REPO --> DRIZZLE[Drizzle repositories]
  DRIZZLE --> SQLITE[(SQLite /app/data/app.db)]
```

Quantity changes use a pessimistic update: the UI disables the affected control and updates only after the server returns the persisted cart.

```mermaid
sequenceDiagram
  participant U as User interface
  participant A as PATCH endpoint
  participant C as Cart domain
  participant R as Cart repository
  participant D as SQLite

  U->>A: PATCH quantity
  A->>A: Validate request with Zod
  A->>C: Update quantity with server stock
  C-->>A: Accept or stock error
  A->>R: Save cart
  R->>D: Persist items
  D-->>R: Updated rows
  R-->>A: Updated cart
  A-->>U: Updated cart response
```

## Local development

Requires Node.js 22.12 or newer.

```bash
npm install
npm run dev
```

Open `http://localhost:4321`. The cart accepts an optional `cartId` query parameter, which is useful for isolated test carts: `/?cartId=my-cart`.

## Commands

```bash
npm run lint        # Lint Astro and JavaScript files
npm run test        # Run Vitest unit/integration tests
npx playwright test # Run browser end-to-end tests
npm run build       # Create the production server build
npm run db:generate # Generate future Drizzle migrations
npm run db:migrate  # Apply migrations with Drizzle Kit
```

The application initializes the SQLite tables at startup as a safety net for a new volume. The committed initial migration is at `src/infrastructure/db/migrations/0000_initial_schema.sql`.

## Docker

```bash
docker compose up --build
```

The multi-stage image installs dependencies, builds the Astro Node server, and starts `dist/server/entry.mjs`. Compose mounts the named `cart_data` volume at `/app/data`, preserving `app.db` across container recreation.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/cart/:cartId` | Fetch a cart |
| `POST` | `/api/cart/:cartId/items` | Add an item |
| `PATCH` | `/api/cart/:cartId/items/:productId` | Set item quantity |
| `DELETE` | `/api/cart/:cartId/items/:productId` | Remove an item |
| `POST` | `/api/products` | Create a product |
| `GET` | `/api/products/:id` | Fetch a product |
| `PUT` | `/api/products/:id` | Update a product |
| `DELETE` | `/api/products/:id` | Delete a product |

All successful API responses use `{ success: true, data }`. Validation, missing-resource, and stock errors use `{ success: false, error }` with the appropriate HTTP status.

## Implementation status

Foundation, domain rules, use cases, REST endpoints, validation, error handling, SQLite/Drizzle persistence, cart UI states, responsive layouts, Vitest coverage, Playwright coverage, Docker, and architecture documentation are included. Git history cleanup and publishing are intentionally left to the repository owner.
