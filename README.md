# Nexa Home Frontend

The web dashboard for Nexa Home, a smart-home automation and energy management app. Control devices room by room, build scenes and automations, track energy use, and see readings and alerts as they happen.

It is a React single-page app that talks to the Nexa Home backend (Spring Boot) over REST and WebSocket.

## Getting started

You need **Node.js 22.22 or newer**, plus **JDK 21 or newer** for the backend.

**1. Start the backend.** It lives in its own repo, `nexa-home-backend`:

```bash
cd nexa-home-backend/backend
./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run
```

**2. Start the frontend** from this repo:

```bash
npm install
npm run dev
```

**3. Open http://localhost:5173** and sign in with one of the backend's demo accounts (password `password123`), or register your own:

| Email | Role in "Maadi Apartment" |
|---|---|
| `omar@nexa.home` | Owner |
| `mona@nexa.home` | Member |
| `cleaner@nexa.home` | Guest |

> The backend only accepts requests from `http://localhost:5173`. If that port is taken, Vite picks another one and API calls fail, so free the port first. For the same reason, `npm run preview` can't reach the API on its default port.

## Configuration

The defaults work for local development. To change them, copy `.env.example` to `.env`:

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8080/api/v1` | Backend REST API |
| `VITE_WS_URL` | `ws://localhost:8080/ws` | Live updates (STOMP over WebSocket) |

Vite builds these values into the bundle, so don't put secrets in them, and rebuild after changing them.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint with oxlint |

There are no automated tests yet.

## Features

| Page | Path | What you can do |
|---|---|---|
| Dashboard | `/` | See the whole home, switch rooms or floors on and off, run scenes, undo and redo |
| Devices | `/devices` | Filter, control and add lights, ACs, plugs and sensors |
| Device detail | `/devices/:deviceId` | View status history, follow readings, simulate readings and faults |
| Rooms & groups | `/rooms` | Organise floors, rooms and nested device groups |
| Scenes | `/scenes` | Build and run multi-step scenes |
| Automations | `/automations` | Create When / If / Then rules and review their runs |
| Alerts | `/alerts` | Acknowledge and resolve alerts |
| Energy | `/energy` | Switch energy policy, compare savings, see daily use |
| Command history | `/history` | Review recent commands, undo and redo |
| Household settings | `/household` | Manage members, roles and guest permissions |
| Your households | `/households` | Switch between households or create one |
| My subscriptions | `/subscriptions` | Watch the devices you follow across all households |

What you see depends on your role in the current household. **Owners** manage everything, **members** control the home but can't change household settings, and **guests** can only control the devices they've been given access to. The backend enforces these rules.

## Tech stack

- React 19 (JavaScript) and React Router 8
- Vite 8
- Tailwind CSS 4, with light and dark themes
- Zod 4 for validating forms, API responses and live messages
- `@stomp/stompjs` for live updates
- oxlint

## Project structure

```
src/
  router.jsx     All routes
  index.css      Tailwind and design tokens
  layouts/       App shell and auth screens
  pages/         One component per route
  components/    UI, grouped by feature (shared controls in ui/)
  hooks/         Data loading and live updates
  lib/           API client, auth and pure helpers
  routes/        Route loaders and auth guards
  schemas/       Zod schemas
```

Pages load data through hooks and pass it down as props. Components don't call the API, and every request goes through `apiRequest` in `src/lib/api.js`.

## More documentation

- `docs/api.md` in the backend repo: the API contract.
- http://localhost:8080/swagger-ui.html: interactive API docs, while the backend is running.
