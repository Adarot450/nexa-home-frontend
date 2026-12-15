# Nexa Home Frontend — Architecture

Smart-home dashboard (devices, rooms, scenes, automations, alerts, energy, households).
This file records how the frontend is built and the decisions behind it. Update it when a
decision changes or a new one is made.

## Stack

| Concern | Choice |
|---|---|
| Build / dev server | Vite 8 (`npm run dev` → http://localhost:5173) |
| UI | React 19, function components + hooks, **JavaScript (`.jsx`/`.js`), no TypeScript** |
| Routing | React Router 8, data router (`createBrowserRouter`) with loaders |
| Styling | Tailwind CSS 4 (`@tailwindcss/vite`), design tokens in `src/index.css` |
| Validation | Zod 4, for **all** validation (forms, API responses, URL params) |
| Lint | oxlint (`npm run lint`), React plugin, `rules-of-hooks` as error |
| Tests | None yet |

## Folder structure

```
src/
  main.jsx              App entry: mounts <RouterProvider>
  router.jsx            Route table (the only place routes are declared)
  index.css             Tailwind import + design tokens (light/dark)
  layouts/              Route layout shells (RootLayout = signed-in app shell, AuthLayout = public auth screens)
  pages/                One component per route (LoginPage, RegisterPage, HomePage, NotFoundPage)
  components/ui/        Generic controls from the design's Core components (TextField, PasswordField, SubmitButton, FormAlert,
                        Icon, Avatar, RoleBadge)
  components/shell/     The signed-in app shell's parts: Sidebar, Topbar, HouseholdMenu, AccountMenu
                        (used by RootLayout)
  components/brand/     Brand marks (LogoMark), shared by the auth hero and, later, the app shell
  components/<area>/    UI for one feature area (components/auth: AuthCard, AuthHero, AuthSwitchLink, PasswordStrength)
  routes/               Route loaders and guards (authLoaders.js)
  hooks/                Shared React hooks (useDismiss.js)
  lib/                  Non-UI modules: API client (api.js), auth/session (auth.js), theme.js, household.js,
                        roles.js, initials.js, passwordStrength.js
  schemas/              Zod schemas, grouped by domain (auth.js, api.js, theme.js)
```

Rules:
- Pages own data fetching and state, and pass props to presentational components.
  Components under `components/` do not call the API.
- Every API request goes through `apiRequest` in `src/lib/api.js`. No raw `fetch` in components.
- Domain API calls are thin functions in `src/lib/` (e.g. `login`, `register`, `fetchMe` in `lib/auth.js`).
- Auth pages are children of the `AuthLayout` route layout (`layouts/AuthLayout.jsx`: hero + centred
  `<Outlet />`), so the hero stays mounted when switching between them. Each page renders its own
  `AuthCard` (title, subtitle, form, footer) and links to the other with `AuthSwitchLink`, which keeps the query string so `?redirectTo=` survives the switch.
- Generic controls go in `components/ui/` so any form can use them; don't put them in a feature folder.

## App shell (RootLayout)

- `RootLayout` = `Sidebar` (left) + `Topbar` + `<main>` with the page (`<Outlet />`), from the design's
  *Sidebar* and *Top bar* components. It reads `{ user, households }` from the root loader and passes
  props down; the shell components don't read loader data themselves.
- Responsive, as in the design: ≥1100px (`wide:` breakpoint) a 248px sidebar with labels;
  640–1100px a 76px icon rail; <640px the nav becomes a horizontal scrolling strip above the page.
  The sidebar is sticky (full viewport height) from 640px up.
- Page content sits in `<main>`: max 1360px wide, 28/32/48px padding (24px below 1100px), 24px gap
  between sections. Pages render their sections directly; they don't add their own outer padding.
- Nav links use `NavLink`, so the active item comes from the URL. Routes for most items don't exist
  yet; they show `NotFoundPage` inside the shell until built.
- Role rules in the sidebar: a GUEST doesn't see Energy / Household and sees Scenes / Automations
  locked. With no household yet, nothing is hidden or locked.
- **Current household:** the top bar's household chip (`HouseholdMenu`) opens a "Switch household"
  popover listing every household from `/me` (name, member count, role, a check on the current one)
  and a "Create household" link to `/households` (not built yet). Picking one makes it current.
  - Only its **id** is saved, in `localStorage` (`nexa.household`, checked with `householdIdSchema`)
    so it survives reloads (`lib/household.js`). The household itself always comes from `/me`.
  - `RootLayout` works out the current household on every render: the picked id, else the saved
    one, else the first. A saved id the user no longer belongs to falls back to the first.
  - Pages read it with `useOutletContext().household` (undefined when the user has none). The
    sidebar's role rules use its `myRole`.
  - With no households the chip is a "Create or join a household" link instead.
- Popovers (household switcher, account menu) close on an outside click or Escape via
  `hooks/useDismiss.js`.
- Top bar: household switcher, local date/time (≥1100px), theme toggle, notifications link (`/alerts`)
  and the account menu (name, email, Sign out → `clearSession()` + redirect to `/login`).
  Left out on purpose until the data exists (no invented numbers): the "Live · synced" connection
  pill (needs the WebSocket client), the bell's unread count and the sidebar's open-alerts count.
- Icons: `components/ui/Icon.jsx` holds the design's stroke icons as inline SVG
  (`<Icon name="bell" />`). Add icons there as screens need them.
- Dark mode: `lib/theme.js`. The choice is saved in `localStorage` (`nexa.theme`, checked with
  `themeSchema`); without one, the OS setting is used. `main.jsx` applies it before the first render.

## Backend contract

- Backend: Java 21 / Spring Boot in the sibling repo `../nexa-home-backend`
  (`backend/mvnw.cmd spring-boot:run`, port 8080). Its frozen API contract is
  `../nexa-home-backend/docs/api.md`. Swagger: http://localhost:8080/swagger-ui.html.
- Base URL: `VITE_API_URL`, default `http://localhost:8080/api/v1` (see `.env.example`).
  The backend's CORS allows only `http://localhost:5173`, so run the dev server on that port.
- JSON in and out. Errors are `{ code, message, details }` (e.g. `401 BAD_CREDENTIALS`,
  `400 VALIDATION_FAILED` with `details` = field → message, `409 EMAIL_TAKEN`).
  Security 401s (missing/expired token) have an **empty body**.
- `apiRequest(path, { method, body, token, signal, schema })`:
  - Adds `Authorization: Bearer <token>` when given. Never sends cookies (the backend
    doesn't allow credentials).
  - Throws `ApiError { status, code, message, details }` for every failure:
    backend errors (body checked with `apiErrorBodySchema`), `NETWORK_ERROR` (status 0)
    and `INVALID_RESPONSE`.
  - With `schema`, the success body is checked with Zod and the parsed data is returned.
    **Always pass a schema** for endpoints whose response the app reads.

## Authentication

- The backend issues one HS256 JWT valid for 12 h, in the login/register response body.
  There is no refresh token, no logout endpoint, no forgot-password endpoint.
- Session storage (`src/lib/auth.js`): **only the token** is stored, always in
  `localStorage` under `nexa.token`. The user stays signed in across tabs and browser
  restarts until the token expires. There is no "keep me signed in" option (removed on
  purpose; the login form has no checkbox). User details are never stored. They come from `/auth/me` on each check, so they can't go
  stale and no personal data sits in the browser. Logging out = `clearSession()`.
  (Besides the token, `localStorage` holds two UI preferences: `nexa.theme` and the
  current household's id `nexa.household`. Neither is personal data.)
- Route protection (`src/routes/authLoaders.js`):
  - Every route under the `root` route (the `RootLayout` shell) is private.
    `requireAuthLoader` checks the token with `GET /auth/me`.
    No token or a 401 clears the session and redirects to `/login?redirectTo=<path>`.
  - `revalidateOnPageChange` re-runs that check on every pathname change, so an
    expired token is caught on the next navigation.
  - The `/me` result `{ user, households }` is the root loader's data. Read it with
    `useRouteLoaderData('root')`; don't copy it into global state.
  - Public routes (`/login`, `/register`) sit **outside** the `root` route, under the pathless
    `AuthLayout` route. Its `redirectIfAuthenticatedLoader` sends a signed-in user onward.
    It also uses `revalidateOnPageChange`, so the check re-runs on /login ↔ /register.
  - `redirectTo` is accepted only if it passes `redirectPathSchema` (a same-origin path
    starting with a single `/`) to prevent open redirects.
- Household roles (OWNER / MEMBER / GUEST) are per household, from `/me`, not in the token.

## Validation (Zod)

- Zod is the only validation library. Use no hand-written checks and no browser-native
  form validation: forms set `noValidate` and validate with a schema on submit.
- Form schemas mirror the backend's Bean Validation rules (e.g. `loginFormSchema`, `registerFormSchema`)
  so most errors are caught before a request. Client-only fields (Register's `confirmPassword`,
  which must match `password`) live in the form schema but are never sent: the `lib/` API
  functions pick the fields the endpoint takes.
- Form errors: `toFieldErrors(zodError)` (`src/schemas/api.js`) gives `{ field: message }`.
  A backend `VALIDATION_FAILED` `details` map is shown the same way, under the field
  (`detailsToFieldErrors`, same file).
- The Register password strength meter (`lib/passwordStrength.js`) is guidance only;
  the enforced rule is the schema's 6–100 characters.
- API responses, error bodies and URL params (`redirectTo`) are all checked with schemas.

## Design system and styling

- Source of truth: the "Nexa Home" design canvas
  (https://claude.ai/artifact/EDi5X1aqPwcHE66AzYLEx8): the *Screens* page and the
  *Design system* page (Tokens, Core components).
- Tokens live in `src/index.css`:
  - Raw values are CSS variables on `:root`, overridden under `.dark` for dark mode.
  - `@theme inline` exposes them as Tailwind colours: `bg`, `surface`, `surface-2/3`,
    `border`, `border-strong`, `ink`, `ink-2`, `muted`, `faint`, `accent` (+ `-hover`,
    `-ink`, `-soft`), `energy`, `online`, `fault` (+ `-soft`).
  - Also: shadows `shadow-e1/e2/e3`, fonts `font-sans` (Inter) and `font-num`
    (Space Grotesk, for live numbers, with `tabular-nums`), text sizes `text-caption`
    (11.5px), `text-small` (12.5px), `text-control` (13.5px), radius `rounded-input`
    (10px), animation `animate-live-ping`, and the auth hero palette `hero-*`.
- Use token utilities. Don't add hex colours in components. When the design needs a value
  that isn't a token, add the token to `index.css` first. Remaining one-off arbitrary values
  (e.g. `text-[40px]` display type) should become tokens when they repeat.
- Fonts are loaded from Google Fonts in `index.html`.
- Role colours `owner`, `member`, `guest` (+ `-soft`) are tokens; `ROLE_TINT` in `lib/roles.js` maps a
  role to its classes. Breakpoint `wide:` = 1100px (in rem so it sorts after `sm`/`md`).
- Not yet ported from the design: the rest of the tokens (status, severity, info, warning).
  Add them as screens need them.

## Routes

| Path | Access | Component |
|---|---|---|
| `/login` | public (signed-in users are redirected) | `AuthLayout` → `LoginPage` |
| `/register` | public (signed-in users are redirected) | `AuthLayout` → `RegisterPage` |
| `/` | private | `RootLayout` → `HomePage` |
| `*` | private | `RootLayout` → `NotFoundPage` |

The design also has Households, Dashboard, Devices, Device detail, Rooms,
Scenes, History, Automations, Rule editor, Alerts, Energy, Household settings and
Subscriptions. None are built yet. After sign-up the user goes to `/` (or `?redirectTo=`);
the design's "create a household or join one by invite" step comes with the Households
screen. The design's "Forgot?" link was left out on purpose, because the
backend has no password reset (see Known gaps).

## Known gaps / open decisions

- **Password reset:** the backend has no forgot/reset/change-password endpoints and no
  email sending, so the login page has no "Forgot?" link. Adding it needs backend work:
  a request-reset endpoint issuing a short-lived single-use token, a confirm endpoint, an
  email provider, and two frontend pages.
- **Token storage:** the token in Web Storage can be read by any injected script (XSS).
  The safer option is an httpOnly cookie, which needs backend changes: set the cookie,
  allow credentials in CORS, and turn CSRF protection back on. This trade-off is accepted
  for now (12 h expiry, no refresh token). Revisit before production.
- **TypeScript:** the repo is plain JS. The team React standard asks for TypeScript props
  interfaces. Decide whether to migrate before the codebase grows.
- **Server-state library:** none yet (no React Query/SWR). Loaders + `apiRequest` for now.
  Decide before building data-heavy screens.
- **401 after load:** a token that expires while a user stays on one page isn't handled
  yet. Plan: `apiRequest` clears the session and redirects to `/login` on 401.
- **Route error UI:** if the backend is down during the auth check, React Router's
  default error screen shows. Needs an `errorElement`.
- **Real-time:** the backend exposes STOMP over `ws://localhost:8080/ws` for live device
  state. No client or approach has been chosen yet.
- **Tests:** none. The standard expects Testing Library tests for critical flows (login,
  route guard) and unit tests for `lib/` and `schemas/`.
