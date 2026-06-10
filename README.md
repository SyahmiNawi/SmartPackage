# Smart Package Locker Management System

A full-stack simulation of a self-service parcel locker station.
Delivery agents store packages; customers retrieve them using a unique pickup code.
Storage charges accrue over simulated days.

---

## Tech Stack

| Layer    | Technology                    |
|----------|-------------------------------|
| Backend  | Node.js 18+, Express 4        |
| Frontend | Nuxt 3, Vue 3, Tailwind CSS   |
| Tests    | Jest 29, Supertest            |
| State    | In-memory (resets on restart) |

---

## How to Run

### Prerequisites
- Node.js 18+
- npm 9+

### 1. Install all dependencies

```bash
npm run install:all
```

### 2. Start both servers (one command)

```bash
npm run dev
```

| Service  | URL                        |
|----------|----------------------------|
| Backend  | http://localhost:3001      |
| Frontend | http://localhost:3000      |
| API docs | See API Reference below    |

### 3. Run backend tests

```bash
npm test
# or separately:
cd backend && npm run test:unit
cd backend && npm run test:integration
```

---

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── app.js               # Express app (no listen — testable)
│   │   ├── server.js            # Entry point
│   │   ├── store.js             # In-memory state + reset()
│   │   ├── errors.js            # AppError class
│   │   ├── models/              # Factory functions (locker, package, customer, agent)
│   │   ├── services/
│   │   │   ├── StorageChargeService.js   # Pure charge calculation
│   │   │   ├── LockerService.js          # Locker lifecycle
│   │   │   └── AgentService.js           # Delivery + retrieval orchestration
│   │   ├── routes/              # REST endpoints
│   │   └── middleware/          # Error handler
│   └── tests/
│       ├── unit/                # Service-level tests
│       └── integration/         # HTTP endpoint tests (Supertest)
└── frontend/
    ├── pages/index.vue          # Main layout + action handlers
    ├── components/
    │   ├── LockerSection.vue    # Groups lockers by size
    │   ├── LockerCard.vue       # Individual locker with nested package rect
    │   ├── AgentSidebar.vue     # Left sidebar — persistent agent history
    │   ├── CustomerSidebar.vue  # Right sidebar — masked pickup codes
    │   └── modals/              # AddLockers, SpawnAgent, RetrievePackage
    └── composables/
        └── useAppStore.js       # All API calls + 3s polling
```

---

## Architecture Decisions

### In-memory state with reset API
Chosen over SQLite/PostgreSQL for zero-setup reviewability. A `POST /api/simulation/reset` endpoint resets all state without restarting the server — useful for the simulation UI.

### Services over fat controllers
Business logic lives in `LockerService` and `AgentService`, not in route handlers. Routes are thin — they validate input and delegate. This makes unit testing services possible without an HTTP layer.

### FIFO queue for concurrency
Node.js is single-threaded so there are no real data races with in-memory operations. The queue handles the *logical* concurrency requirement: when multiple agents spawn simultaneously and lockers are scarce, agents are served in arrival order. When a locker is freed, `_processPendingQueue` auto-assigns the first compatible waiting agent.

### Smallest-locker-first assignment
`LockerService.findBestLocker` iterates size tiers from `packageSize` upward (`small → medium → large`). A small package can be stored in a medium or large locker if no small is available — but the system always tries the smallest fitting option first.

### Tiered storage pricing per locker size
Base rates are configurable constants in `StorageChargeService` (Small $1/day, Medium $2/day, Large $3/day). The multiplier tiers (1×, 2×, 3×) apply at day 1–5, 6–10, 11+. The `currentDay` counter in the store is advanced by `POST /api/simulation/next-day`.

### Frontend polling
The composable polls all endpoints every 3 seconds so any external state changes (e.g. queue auto-assignments triggered by a retrieval) are reflected without a full page refresh. No WebSocket complexity needed for a simulation tool.

---

## API Reference

### Lockers
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/lockers` | List all lockers |
| POST | `/api/lockers` | Add lockers `{ small, medium, large }` |
| DELETE | `/api/lockers/:id` | Delete locker (blocked if occupied → 409) |
| POST | `/api/lockers/:id/retrieve` | Retrieve package `{ pickupCode }` |

### Agents & Customers
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/agents` | List all agents (full history) |
| POST | `/api/agents/spawn` | Spawn agents `{ count, packageSize }` |
| GET | `/api/customers` | List all customers |
| GET | `/api/packages` | List all packages with current accrued charge |

### Simulation
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/simulation/state` | `{ currentDay }` |
| POST | `/api/simulation/next-day` | Advance day counter |
| POST | `/api/simulation/reset` | Wipe all state |

---

## Tradeoffs & Assumptions

- **No authentication** — out of scope per the challenge brief; the pickup code acts as the access credential.
- **No persistence** — state is lost on server restart by design; use `POST /api/simulation/reset` to reset without restarting.
- **Pickup code uniqueness** — codes are 6-character alphanumeric (36^6 ≈ 2.2 billion combinations). Collision probability is negligible for a simulation; a production system would use UUID-backed codes with a uniqueness check.
- **Package size vs locker size** — a small package may occupy a medium or large locker if no small locker is available. The locker card visually communicates this via a size-proportional nested rectangle.
- **Agent limit** — spawning is capped at 50 per request to prevent accidental store flooding.

---

## AI Tool Disclosure

This solution was built with Claude (Anthropic) as a coding assistant in Cowork mode.

The AI was used to:
- Generate boilerplate and file scaffolding
- Suggest test cases for edge conditions
- Write Vue component templates

All business logic, architectural decisions, data model design, and test strategies were directed, reviewed, and validated by the engineer. The AI-generated output was treated as a first draft — reviewed for correctness, SOLID compliance, and test coverage before acceptance.
