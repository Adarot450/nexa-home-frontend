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
| Validation | Zod 4, for **all** validation (forms, API responses, URL params, live pushes) |
| Real-time | `@stomp/stompjs` 7 (STOMP over plain WebSocket), see *Live updates* |
| Lint | oxlint (`npm run lint`), React plugin, `rules-of-hooks` as error |
| Tests | None yet |

## Folder structure

```
src/
  main.jsx              App entry: mounts <RouterProvider>
  router.jsx            Route table (the only place routes are declared)
  index.css             Tailwind import + design tokens (light/dark)
  layouts/              Route layout shells (RootLayout = signed-in app shell, AuthLayout = public auth screens)
  pages/                One component per route (LoginPage, RegisterPage, DashboardPage, DevicesPage, DeviceDetailPage,
                        RoomsPage, ScenesPage, HistoryPage, AutomationsPage, RuleEditorPage, AlertsPage, EnergyPage,
                        HouseholdPage, HouseholdsPage, SubscriptionsPage, NotFoundPage)
  components/ui/        Generic controls from the design's Core components (TextField, PasswordField, SubmitButton, FormAlert,
                        Icon, Avatar, RoleBadge, SeverityBadge, Toast, Segmented, ConfirmDelete) and styles.js (shared CARD / OVERLINE /
                        buttonClass() class strings, so a <Link> and a <button> can look the same)
  components/shell/     The signed-in app shell's parts: Sidebar, Topbar, HouseholdMenu, NotificationsMenu, AccountMenu
                        (used by RootLayout)
  components/brand/     Brand marks (LogoMark), shared by the auth hero and, later, the app shell
  components/<area>/    UI for one feature area (components/auth: AuthCard, AuthHero, AuthSwitchLink, PasswordStrength;
                        components/dashboard: the dashboard's sections; components/devices: DeviceCard and its
                        controls, used by the devices page and the guest dashboard, filters, Add device modal,
                        and Device detail's sections: DeviceDetailHeader, DeviceStats, DeviceControlPanel,
                        StatusHistory, DeviceInfoCard, DemoTools; components/rooms: FloorTree, RoomGroups,
                        GroupNode, GroupMenu, NewGroupForm, MoveGroupForm, AddDevicesForm, DeviceChecklist, ConfirmBox, NameForm; components/scenes: SceneList, SceneEditor, StepRow;
                        components/history: CommandTable; components/automations: RuleList, RuleSummary,
                        RuleBadges, RuleHistory, RuleEditor and its parts: RuleBlock, TriggerEditor,
                        ConditionRow, AddConditionMenu, RuleAside, fields; components/alerts: AlertList;
                        components/energy: PolicyCards, CompareCard, TopConsumers, DailyChart;
                        components/household: MembersCard, InviteForm, GuestPermissionsCard, GeneralCard, DangerZone;
                        components/subscriptions: SubscriptionGroup, SubscriptionRow;
                        components/households: HouseholdCard, CreateHouseholdForm)
  routes/               Route loaders and guards (authLoaders.js)
  hooks/                Shared React hooks (useDismiss.js, useUndoRedo.js, useHouseholdData.js + useDashboardData.js /
                        useDevicesData.js / useDeviceDetailData.js / useRoomsData.js / useScenesData.js / useHistoryData.js / useAutomationsData.js / useRuleEditorData.js / useAlertsData.js / useEnergyData.js / useHouseholdSettingsData.js, useSubscriptionsData.js, useHouseholdsOverview.js, useHomeAction.js, useHomeFeed.js,
                        useFollowFeed.js, useLiveFloors.js,
                        useNotifications.js)
  lib/                  Non-UI modules: API client (api.js), auth/session (auth.js), home.js (per-home API calls:
                        floors, alerts, scenes, commands, energy, device actions), dashboard.js (pure helpers
                        that turn API data into what the dashboard shows), liveFeed.js (STOMP connection),
                        devices.js (pure filter/grouping helpers for the devices page, and Device detail's stats,
                        status-history text and dates), rooms.js (pure helpers for Rooms & groups: picked room,
                        group tree, ungrouped devices, counts), scenes.js (pure helpers for the scene step editor:
                        actions per device kind, API step ↔ editor step, skip warnings),
                        history.js (pure helpers for Command history: range filter, command titles and icons, times),
                        automations.js (pure helpers for Automations and the rule editor: options, API rule ↔ form,
                        When / If / Then phrases, rule-run figures),
                        alerts.js (pure helpers for the Alerts center and notifications: filters, counts, icons,
                        times, device locations),
                        energy.js (pure helpers for the Energy page: policy order and effects, savings, live top
                        consumers, Away's device count, chart axes and day totals),
                        floors.js (builds the house tree from the topology and the device list, watt sums),
                        liveUpdates.js (pure merges of live pushes into REST data), theme.js,
                        household.js (current household id, and the Household settings API calls),
                        members.js (pure helpers for Household settings: access lines, guest permissions ↔ form),
                        subscriptions.js (pure helpers for My subscriptions: groups by household, row values, live merges),
                        households.js (pure helpers for Your households: each card's counts, live draw and badge),
                        roles.js (role tints, and the household mark tints shared by the switcher and Your households),
                        initials.js, passwordStrength.js
  schemas/              Zod schemas, grouped by domain (auth.js, api.js, theme.js, home.js, devices.js, rooms.js, scenes.js, rules.js, household.js)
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
- Role rules in the sidebar: a GUEST doesn't see Scenes, Automations, Energy, Household or Command
  history (no locked items; the backend refuses guests on all of them). With no household yet,
  nothing is hidden.
- **Current household:** the top bar's household chip (`HouseholdMenu`) opens a "Switch household"
  popover listing every household from `/me` (name, member count, role, a check on the current one)
  and a "Create household" link to `/households` (Your households). Picking one makes it current.
  - Only its **id** is saved, in `localStorage` (`nexa.household`, checked with `householdIdSchema`)
    so it survives reloads (`lib/household.js`). The household itself always comes from `/me`.
  - `RootLayout` works out the current household on every render: the picked id, else the saved
    one, else the first. A saved id the user no longer belongs to falls back to the first.
  - Pages read it with `useOutletContext().household` (undefined when the user has none). The
    sidebar's role rules use its `myRole`. Pages switch it with `useOutletContext().selectHousehold(id)`.
  - With no households the chip is a "Create or join a household" link instead.
- Popovers (household switcher, account menu) close on an outside click or Escape via
  `hooks/useDismiss.js`.
- Top bar: household switcher, live connection pill (≥640px), local date/time (≥1100px), theme
  toggle, notifications bell (`NotificationsMenu`, see *Alerts*) and the account menu (name, email, Sign out →
  `clearSession()` + redirect to `/login`). The pill shows "Live · synced" while connected,
  "Reconnecting…" after a drop, and nothing while first connecting (see *Live updates*).
  Left out until the data exists (no invented numbers): the sidebar's open-alerts count (the shell
  doesn't load alerts).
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
- Status and severity tokens are ported too: `off`, `offline`, `info`, `warning`, `critical` (+ `-soft`),
  `on-critical` (text on a critical fill), `light-on` (+ `-soft`, a lit bulb's icon tile), and radius
  `rounded-card` (16px).
- Rule builder keys: `rule-when` and `rule-if` (+ `-soft`) colour the WHEN and IF labels; THEN uses the accent.

## Routes

| Path | Access | Component |
|---|---|---|
| `/login` | public (signed-in users are redirected) | `AuthLayout` → `LoginPage` |
| `/register` | public (signed-in users are redirected) | `AuthLayout` → `RegisterPage` |
| `/` | private | `RootLayout` → `DashboardPage` |
| `/devices` | private | `RootLayout` → `DevicesPage` |
| `/devices/:deviceId` | private | `RootLayout` → `DeviceDetailPage` |
| `/rooms` | private | `RootLayout` → `RoomsPage` |
| `/scenes` | private | `RootLayout` → `ScenesPage` |
| `/history` | private | `RootLayout` → `HistoryPage` |
| `/automations` | private | `RootLayout` → `AutomationsPage` |
| `/automations/new`, `/automations/:ruleId` | private | `RootLayout` → `RuleEditorPage` |
| `/alerts` | private | `RootLayout` → `AlertsPage` |
| `/energy` | private | `RootLayout` → `EnergyPage` |
| `/household` | private | `RootLayout` → `HouseholdPage` |
| `/households` | private | `RootLayout` → `HouseholdsPage` |
| `/subscriptions` | private | `RootLayout` → `SubscriptionsPage` |
| `*` | private | `RootLayout` → `NotFoundPage` |

After sign-up the user goes to `/` (or `?redirectTo=`). With no household yet, the top bar's chip
links to `/households` to create one. The design's "Forgot?" link was left out on purpose, because the
backend has no password reset (see Known gaps).

## Live updates

- `VITE_WS_URL` (default `ws://localhost:8080/ws`, see `.env.example`). The backend pushes on
  `/topic/homes/{homeId}/devices` (DeviceDto), `/readings` (SensorReading, ~every 5 s per device)
  and `/alerts` (AlertDto). Every payload is checked with Zod; one that doesn't match is dropped.
- `RootLayout` owns **one connection for the current household** (`useHomeFeed`), so it survives
  page changes and is replaced when the household changes. It reconnects every 3 s after a drop.
  Pages get a stable event bus as `useOutletContext().feed` and listen with
  `useLiveEvents(feed, handler)`; `useOutletContext().liveStatus` is `connecting | live | reconnecting`.
- Events: `device`, `reading`, `alert`, and `reconnected` (pushes may have been missed during the
  drop, so pages refetch).
- **The house tree** (`floors`, used by most pages) is built on the client: `fetchFloors` loads
  `GET /homes/{id}/floors` (topology only: floors → rooms → groups) and `GET /homes/{id}/devices`
  in parallel, and `buildFloors` (`lib/floors.js`) puts each device in its room and sums the watts
  per room and floor. Pages get the same `floors → rooms → { devices, groups, totalWatts }` shape as
  when the backend sent it whole. (`GET /homes/{id}/tree` has power per node too, but not the
  device details the cards need.)
- Merging is done by pure functions in `lib/liveUpdates.js`. Room and floor watts are recomputed
  as the sum of their devices, as the backend does. A device the page hasn't loaded in that room
  (new, or moved) triggers a refetch instead.
- The CONNECT frame sends `Authorization: Bearer <token>`, but **the backend doesn't check it yet**
  (see Known gaps).

## Dashboard (`/`)

- Built from the design's *Dashboard — Owner* and *Dashboard — Guest* artboards, for the current
  household (`useOutletContext().household`).
- Data: `useDashboardData(householdId, role)` loads everything in parallel with `apiRequest`
  (a page-level hook, not a route loader, because the current household is picked in `RootLayout`
  state). Owners/members: floors, alerts, scenes, commands (undo stack), energy policy and the last
  8 days of energy. Guests: floors, alerts and `GET /households/{id}` for their own permissions
  (the other endpoints return 403 to guests).
- Actions go through `useHomeAction`: one at a time (buttons disable while it runs), a failure
  shows a `Toast` with the backend's message and code, and the data is refetched afterwards.
- Owners/members: critical-alert banner with Acknowledge, Undo (top of `/history`), Good Night,
  four stat tiles, the house → floors → rooms overview, quick scenes (first 3) and open alerts.
  Each floor and room has one power button (`AreaPowerButton`): "Turn off" while any device in it
  is on, "Turn on" when they're all off, disabled when none can be switched (only faulty or
  offline ones). It calls `POST /homes/{id}/areas/{areaId}/off` or `/on`; either is one undoable
  command. The backend switches every kind of device in the area, plugs included (Good Night
  still switches only lights and ACs). Guests: an access banner, device cards for their rooms (power switch and
  brightness only on the devices their permissions allow, the rest read-only), other rooms as
  locked tiles, and alerts read-only.
- Data loading is shared with the devices page: `useHouseholdData(householdId, role, load)` (the
  key/abort/reload/patch logic), and `useLiveFloors` merges pushes into any data with `floors`.
- Live: device, reading and alert pushes update the page in place (see *Live updates*); the
  "Live power" tile shows a pulse while connected. Undo, scenes and energy figures still refresh
  only after the user's own actions or a reconnect.
- Left out on purpose (no invented numbers): the live-power sparkline (no power-history endpoint),
  the "Mona turned off…" toast (no push says who ran a command), the escalation countdown (the
  30 s window is backend config), and "acknowledged at" times (not in `AlertDto`).

## Devices (`/devices`)

- Built from the design's *Devices + Add device modal* artboard. Data: `useDevicesData` loads
  `/floors` (devices grouped by floor and room, with live watts) plus `GET /vendors` for owners and
  members, or `GET /households/{id}` for a guest's permissions. Live pushes via `useLiveFloors`.
- Header summary (devices, rooms, online, faults, offline, live watts), kind tabs and status tabs
  with counts, and a name/vendor search. Filters are page state (not in the URL); while filtering,
  rooms with no match are hidden.
- `DeviceCard` (also used by the guest dashboard): lights get power + brightness, ACs power + a
  setpoint stepper (16–30 °C, 0.5° steps), plugs live watts, sensors readings. FAULT shows the
  reason with a red border; OFFLINE is dashed and greyed. A guest's devices outside their access are
  read-only with a lock line. Device names link to `/devices/:id` (Device detail).
- Add device (owners/members): a native `<dialog>` with vendor → kind (kinds the vendor doesn't
  make are disabled, from `/vendors`) → name, room and optional rated load (sent as `ratedWatts`
  for lights, `loadWatts` for plugs; the backend takes no load for ACs or sensors).
  Validated with `addDeviceFormSchema`; backend `VALIDATION_FAILED` details show under the fields.
- Left out on purpose (no data): the plug sparklines (no power-history endpoint), "updated
  10 s ago" times and "fault since" times (not in `DeviceDto`).

## Device detail (`/devices/:deviceId`)

- Built from the design's *Device detail* artboard. The `:deviceId` param is checked with
  `deviceIdParamSchema`. Data: `useDeviceDetailData` loads `/floors` (the device is looked up in the
  current household's tree, so it comes with its room and floor and stays live via `useLiveFloors`),
  `GET /subscriptions` (the user's own, for Follow) and, for guests, `GET /households/{id}`. The
  status history (`GET /devices/{id}/history`, last 20) is only requested once the device is found
  in this household; an unknown or foreign id shows "Device not found".
- `useHouseholdData` takes an optional `resourceId` (here the device id) that is part of its key and
  is passed to `load`.
- Header: breadcrumb, status, Follow control (any member, `FollowControl`): the switch follows every
  reading (`POST /subscriptions` with no metric) or, off, deletes all the device's subscriptions; its
  chevron opens a menu to follow only some readings (`POST /subscriptions` with `metric`: the ones
  the device reports, `followableMetrics`). `followChanges` in `lib/subscriptions.js` works out the
  requests; unticking one reading while following everything follows the others one by one. New
  subscriptions are created before old ones are deleted, so a failure never unfollows. And, for owners, Delete with an inline
  confirm step, then back to `/devices`.
- Stat tiles come from what the device reports (`deviceStats`): temperature, humidity, motion,
  battery, brightness, and power draw with its share of the room's load. Controls (not for sensors):
  power, plus brightness or setpoint; disabled with the reason while FAULT/OFFLINE or for a guest
  without access. A FAULT device that is on can still be switched off.
- Demo tools (owners and members): simulate a reading (only metrics the device reports), force a
  fault (optional reason, max 120), set offline, reconnect. Validated with
  `simulateReadingFormSchema` / `faultFormSchema`. All actions go through `useHomeAction`.
- A pushed status change for this device refetches the history.
- Left out on purpose (no data): the live readings chart and range tabs (no reading-history
  endpoint), "Today kWh / cost / running time" (no per-device energy), "from <probe> · 10 s ago",
  the comfort-policy hint and "cooling toward setpoint" progress, groups, followers, rated load,
  the Details Edit button (no rename/move endpoint), and who or what caused each status change
  (not in the history DTO).

## Rooms & groups (`/rooms`)

- Built from the design's *Rooms & groups* artboard. Data: `useRoomsData` loads the house tree only
  (see *Live updates*); each room carries its `groups` (a flat list of
  `{ id, name, deviceIds, parentGroupId }`, `groupSchema`).
  Any member can read it; live pushes via `useLiveFloors`.
- Left: the Floors card (floors → rooms, device count and live watts). Picking a room (page state,
  not in the URL; defaults to the first room) shows its groups on the right.
- Right: the room's groups (`roomGroups` in `lib/rooms.js` builds the tree), each device with
  its status and a Remove button, then the New group form and the "Ungrouped:" line.
- Owners and members: Add floor (`POST /homes/{id}/floors`), Add room on a floor (header button =
  the picked room's floor, or the `+` on any floor row; `POST /floors/{floorId}/rooms`, then the new
  room is picked), New group (name and at least one device; `POST /rooms/{roomId}/groups`) and Remove
  a device from a group (`PUT /groups/{groupId}` with the remaining devices; removing the last one
  deletes the group with `DELETE /groups/{groupId}`, since a group needs a device; both through
  `useHomeAction`). Guests see it read-only.
- The backend allows a device in **one group per room** only, so the New group form offers only
  ungrouped devices.
- **Subgroups** (any depth): a group with a `parentGroupId` shows inside that group (`GroupNode` renders
  itself). Group options › **Add subgroup** is the New group form with the parent set; **Move**
  (`MoveGroupForm`) puts a group in another group of the room or back at the room's top level.
  - A subgroup needs a device of its own, and a device is in one group only, so a subgroup takes
    ungrouped devices, not its parent's.
  - `PUT /groups/{groupId}` replaces the parent too: leaving `parentGroupId` out un-nests the group.
    `updateGroup(token, homeId, group, changes)` therefore always sends the whole group.
  - Deleting a group (or removing its last device) moves its direct subgroups to the room's top
    level, not to the grandparent. The delete confirm says so.
  - Deleting the last *device* of a group with subgroups leaves the group with none. The backend
    won't save it like that, so Rename and Move are disabled until a device is added.
- Names: the backend only requires non-blank; the forms cap them at 60 characters (our choice, the
  same as device names).
- Group options (⋯ on each group, owners and members): **Rename** (below), **Add devices** opens an inline form under the
  group with the room's ungrouped devices (`groupDevicesFormSchema`, at least one) and sends
  `PUT /groups/{groupId}` with the group's devices plus the picked ones; **Delete group**
  (`DELETE /groups/{groupId}`, its devices stay in the room, ungrouped).
- Delete room (footer of the room card) and delete floor (trash on each floor row), each with an
  inline confirm (`ConfirmBox`, Keep focused). The backend only deletes a room with no devices
  (`ROOM_NOT_EMPTY`; its groups go with it) and a floor with no rooms (`FLOOR_NOT_EMPTY`), so the
  buttons are disabled until then and say why. Deletes go through `useHomeAction` (refusals are a toast).
- Rename: floors (pencil on the floor row, `PATCH /floors/{floorId}`), rooms (Rename in the room
  card's header, `PATCH /rooms/{roomId}`) and groups (Group options › Rename, `PUT /groups/{groupId}`
  with the devices unchanged). Each opens the inline `NameForm` filled with the current name
  (selected); an unchanged name just closes it, and errors show in the form.
- Not built yet: moving a device to another room (no endpoint).

## Scenes (`/scenes`)

- Built from the design's *Scenes + step builder* artboard. Data: `useScenesData` loads `/scenes`
  (then each scene's steps, `GET /scenes/{id}`, attached as `stepList`) and the house tree in parallel (the floors feed the device picker; live pushes via `useLiveFloors`
  keep the skip warnings current). Owners and members only: guests get a short "Scenes are for
  owners and members" message (for a direct link; the sidebar hides Scenes from them), and nothing is loaded for them.
- Left: the saved scenes (pick one to edit; Run on each) and the built-in Good Night
  (`POST /scenes/good-night`, not editable). Right: the editor for the picked scene (page state,
  defaults to the first scene) or a new one (New scene; with no scenes the new form shows).
- A step is device + action: lights Turn on / Turn off / Set brightness (0–100 %), ACs Turn on /
  Turn off / Set setpoint (16–30 °C, 0.5° steps), plugs Turn on / Turn off. Sensors can't be
  picked. SET steps send `settingKey` `brightness` / `setpoint` and `settingValue` as a string.
  The form schema (`sceneFormSchema`) uses an `op` per step (`ON`, `OFF`, `SET_BRIGHTNESS`,
  `SET_SETPOINT`) and `toSceneRequest` maps it to the API shape.
- Save sends every step (`POST /scenes`). The backend can't update a scene, so saving a changed
  scene creates the new version and then deletes the old one (create first, so a failure never
  loses the scene; it gets a new id and moves to the end of the list). If the delete fails, a toast
  says so and the old version stays listed. Delete
  has a confirm step; Run (in the editor header) runs the saved scene, so it's disabled while there are unsaved
  changes. The name is capped at 60 characters (our choice), at least one step is required.
- Warnings mirror `SceneService.run`: a step on an OFFLINE device, or on a FAULT device unless it
  turns it off, is skipped, so it says so. A step whose device was deleted must be removed
  before saving.
- Steps reorder with Move up / Move down buttons instead of the design's drag handle (keyboard
  accessible, no drag-and-drop library).
- Left out on purpose (no data): "last run" times and per-scene icons (one generic icon).

## Command history (`/history`)

- Built from the design's *Command history* artboard. Data: `useHistoryData` loads
  `GET /homes/{id}/history` and `GET /households/{id}` (member names and roles) in parallel.
  Owners and members only (the backend now lets any member read it, but the sidebar hides the page
  from guests); guests get a short message and nothing is loaded.
- **The list is the backend's undo stack** (`CommandInvoker`), newest first, at most 50, each item
  `{ command, userId, at }`. Only the top command has Undo (`POST /homes/{id}/undo`, which returns
  `{ undone, command }`); an undone command is popped, so it leaves the list.
- Redo (`POST /homes/{id}/redo`), on Command history and the dashboard: the backend keeps a redo
  stack but doesn't expose it, so `useUndoRedo` remembers what the page undid (per household, for
  that visit) and shows `Redo “<command>”` while there is one. Any new command clears the backend's
  stack, so the dashboard forgets the list when it runs one, and a redo that returns
  `undone: false` (someone else ran a command) clears it with a "Nothing to redo" toast.
- Range tabs (Today / 7 days / 30 days) filter the loaded list on the client by `at`; they're page
  state, not in the URL. Times are today's `HH:MM:SS`, else "Yesterday 00:58" / "Sun 13 Dec, 11:20".
- The DTO has no command kind, so `describeCommand` reads it from the description's wording
  (the backend's `describe()` texts): Good Night, `<NAME> policy`, `apply settings {…} to <device>`,
  `turn on/off …` (devices and areas); anything else is shown as a scene.
- "Who" maps `userId` to the member (a GUEST badge for guests' own commands, "Former member" if they
  left).
- No push says a command ran, so a device push or a reconnect refetches the list.
- `Segmented` (the design's segmented control) moved from the devices filter bar to `components/ui`.
- Left out on purpose (no data): the design's UNDONE rows ("Undone by Mona at 14:02"), automation
  rows (rules act on devices directly, not through the undo stack), the "Devices affected" column
  (the history items no longer carry device ids), per-row detail lines
  (e.g. "AC setpoints to 22 °C", "3 steps") and the "you'll be asked before it's overwritten"
  conflict prompt (the backend doesn't detect conflicts).

## Automations (`/automations`) and the rule editor

- Built from the design's *Automation rules + rule history* and *Rule editor* artboards. Owners and
  members only (guests get a short message, as on Scenes, and nothing is loaded for them).
- Automations: `useAutomationsData` loads `GET /homes/{id}/rules`, the latest 200 rule runs
  (`GET /homes/{id}/rule-history?limit=200`, the backend's maximum) and `/floors` (device names) in
  parallel. Each rule shows an enable switch (`PATCH /rules/{id}/enabled`, through `useHomeAction`),
  its When / If / Then summary, and its latest run's result and time from the loaded runs ("no
  recent runs" if none). The header's "fired N times today" counts the loaded runs. Rule history
  filters the loaded runs on the client: one rule or the whole home, and All / Failed (Failed =
  FAILED or PARTIAL). No push says a rule ran, so a device push or a reconnect refetches.
- Rule editor: a separate route, as in the design (`/automations/new`, `/automations/:ruleId`).
  `useRuleEditorData` loads the rules (there is no single-rule GET, so the page picks one; an
  unknown id shows "Rule not found") and `/floors`, kept live with `useLiveFloors`. Saving
  (`POST /homes/{id}/rules` or `PUT /rules/{id}`, which replaces the whole rule) or deleting
  (`DELETE /rules/{id}`, with a confirm step) goes back to Automations.
- The form mirrors `RuleRequest` and `RuleService.validateRequest` (`ruleFormSchema`): a trigger
  (sensor reading: a sensor, one of its metrics, operator, threshold; time of day: HH:mm and days,
  Cairo time; device event: a device and the status it changes to), optional conditions (device
  state, device healthy, time range, recent motion, total home power; time range and total power
  can be added once) and at least one action. Actions reuse the scene step row (`StepRow` with
  `noun="Action"` and `actionWarning`), since they are the same device + action pairs. The
  backend's own errors (e.g. a device from another home) show in the form's alert with their code.
- Cooldown defaults to 300 s for a new rule (our choice): with 0, a sensor rule would fire on every
  reading (about every 5 s). The trigger keeps every type's fields, so switching type and back loses
  nothing; only the picked type's fields are sent.
- Live hints: the sensor trigger shows the sensor's current reading and whether the trigger matches
  now; the total-power condition shows the home's live draw; actions warn when their device is
  FAULT or OFFLINE (the action would fail and the run be PARTIAL or FAILED).
- Left out on purpose (no data or endpoint): the design's "Test with live values" checklist (the
  recent-motion condition needs motion history the frontend doesn't have), the rule options (⋯)
  menu (delete is in the editor), and per-rule "fired today" counts beyond the latest 200 runs.

## Alerts (`/alerts`) and notifications

- Built from the design's *Alerts center + notifications* artboard. Data: `useAlertsData` loads
  `GET /homes/{id}/alerts` (every alert, newest first), `/floors` (each alert's "Room · Floor") and
  `GET /households/{id}` (who acknowledged or resolved it; `acknowledgedBy` / `resolvedBy` are user
  ids) in parallel. Any member can read it, guests included.
- "Open only" (a switch) and the severity tabs filter the loaded list on the client; page state, not
  in the URL. Open = not resolved, as on the dashboard (the backend's `onlyOpen` also drops
  acknowledged alerts, so it isn't used).
- Owners and members: Acknowledge (primary on an unacknowledged CRITICAL) and Resolve, through
  `useHomeAction`. An acknowledged alert keeps a disabled "Acknowledged" and Resolve. Guests see the
  list read-only. Resolved alerts are dimmed with "Closed"; one whose `resolvedBy` is `"system"` (or null)
  was closed by the backend when its device came back.
- Live: pushed alerts are merged in (`upsertAlert`); a device push or a reconnect refetches, because
  INFO alerts ("back to normal", which also resolves the earlier ones) aren't pushed.
- `AlertDto`'s `resolvedBy` / `resolvedAt` were added to `alertSchema` (both were already sent).
- Notifications: `RootLayout` owns `useNotifications` (`GET /notifications`, the user's own across
  every household) and passes it to the top bar's `NotificationsMenu`: the bell's unread count, a
  popover listing them (household name, plus the user's role there when it isn't the current one),
  Mark all as read (one `POST /notifications/{id}/read` each; the backend has no bulk endpoint), and
  a link to `/alerts`. Each row is a link to `/alerts` that acts like the dashboard's "View alert":
  it marks the alert's notifications read and, for another household's notification, makes that
  household current first. It refetches when opened and on an alert push or
  reconnect of the current household.
- Acknowledging or resolving an alert (Alerts center or the dashboard banner), or following the
  dashboard banner's "View alert", also marks the user's own notifications about it as read: `useNotifications().markAlertRead`, shared with pages as
  `useOutletContext().markAlertRead`. The backend keeps the two separate, so this is done on the
  client after the action succeeds. It's per user: another member's notifications stay unread until
  they act. Alerts the backend closes itself (device back) don't mark anything.
- Left out on purpose (no data): acknowledged-at times and resolve notes ("router restarted"; resolve
  takes no body), the exact escalation time and recipients (the 30 s window is backend config), the
  design's non-alert notifications (guest access changes, invites: the backend only notifies on
  critical alerts) and its "All households / Unread" tags in the popover.

## Energy (`/energy`)

- Built from the design's *Energy* artboard. Owners and members only (every `/energy` endpoint is
  403 for guests; they get a short message, as on Scenes, and nothing is loaded for them).
- Data: `useEnergyData` loads the policy (`GET /energy/policy`), every policy's estimate
  (`GET /energy/compare`), the last 90 days (`GET /energy/daily?days=90`, the API's maximum) and
  `/floors`, in parallel. The 7 / 30 / 90-day range and the kWh / EGP unit are page state, not in the
  URL; shorter ranges are cut from the 90 days on the client.
- Policy cards: one per `available` policy, in the design's order (Comfort, Eco, Away). The active
  one is outlined with its estimated day; the others show "SAVES n%" against Comfort (from compare)
  and a Switch button (`PUT /energy/policy`, through `useHomeAction`; one undoable command). What
  each does comes from the API contract; Away's "N devices on now would turn off" mirrors
  `AwayPolicy` (lights, ACs and plugs that are ONLINE, except a plug whose name contains "fridge").
- Policies only turn devices off (Away); Comfort and Eco only change settings and never turn anything
  on, so leaving Away leaves devices off (backend behaviour, kept on purpose). The page says so under
  the Energy policy heading.
- Compare: bars and a table from `/energy/compare`. The backend counts only working devices (ONLINE
  or OFF, kept on purpose), so when some lights, ACs or plugs are FAULT or OFFLINE the card says how
  many aren't counted (`uncountedCount`). Its estimates use the devices' rated load, not
  the last 30 days as the design's caption says, so the caption says so.
- Top 5 right now: computed from the live device tree (`topConsumers`), the same ranking as
  `GET /energy/top-consumers`, so it updates with every reading push without refetching. Device
  names link to Device detail.
- Daily consumption: HTML bars (not SVG, so rounded ends don't stretch), today's bar lighter, a
  dashed line at Comfort's estimated day, a hover tooltip per day and a screen-reader table. The
  average leaves out today. kWh show two decimals below 10 (`formatKwh`).
- Live: reading pushes patch the device tree; a device push (which may be someone else switching
  policy) or a reconnect refetches everything.
- Left out on purpose (no data): the tariff in the subtitle (not in the API; working it back from the
  rounded estimates was visibly wrong), "since 18:05" on the active policy (no switch time), and
  "Rules still run, alerts still notify" on Away (not in the contract).

## Household settings (`/household`)

- Built from the design's *Household settings & members* artboard. Owners change everything;
  members see the members, roles, access and name read-only (`GET /households/{id}` is open to any
  member); guests get a short message (the sidebar hides the page from them) and nothing is loaded.
- Data: `useHouseholdSettingsData` loads `GET /households/{id}` (members, each with `email` and, for
  guests, `permissions`) and `/floors` (rooms and devices for the permissions form, and the device
  count for Delete) in parallel. A device push or a reconnect refetches.
- Every change also revalidates the root loader (`/auth/me`), since the household's name, member
  count and the user's own role live there (top bar, sidebar). Leaving the household (removing
  yourself) or deleting it goes to `/`, where `RootLayout` picks the next household.
- Members: role is a select per row (`PATCH …/members/{uid}/role`), the trash button has an inline
  confirm (`DELETE …/members/{uid}`); the only owner's trash button is disabled. The backend's
  `LAST_OWNER` refusal shows above the table with its code, as in the design; other failures are a
  toast (`useHomeAction`).
- Invite by email (`POST …/members`, email + role): the backend adds an **existing account**
  straight away, so there are no pending invites. `NOT_FOUND` and `ALREADY_MEMBER` show under the
  email field. A new guest starts with no rooms and becomes the guest being edited.
- Guest permissions: one guest at a time (the first, or the one whose Access cell was clicked).
  Rooms, optional devices in those rooms (devices of unticked rooms aren't sent), days (Java
  `DayOfWeek` names, none = every day) and a time window (both times or neither,
  `guestPermissionsFormSchema`), with a plain-language summary. The form is keyed by the saved
  permissions, sorted (`permissionsKey`), because the backend returns them as sets in any order.
- General: rename (`PATCH /households/{id}`, 1–80 characters as `RenameHouseholdRequest`).
  Danger zone: Delete (`DELETE /households/{id}`) after typing the household's name.
- Left out on purpose (no data or endpoint): pending invites with Resend / Cancel (the backend has no
  invites, only direct adds), the time zone row (always Cairo, backend-wide) and the currency/tariff
  row (not in the API), and the design's exact rule/scene counts in the Delete text (not loaded here;
  the text names them without numbers).

## My subscriptions (`/subscriptions`)

- Built from the design's *My subscriptions* artboard. Any member, guests included (following a
  device only needs membership). Not tied to the current household: it lists the user's own
  subscriptions across **every** household, grouped by household in `/me` order, each with the
  user's role there.
- Data: `useSubscriptionsData` loads `GET /subscriptions`, then `/floors` of each household the user
  follows devices in and still belongs to (names, kinds, statuses, current readings). It is its own
  hook, not `useHouseholdData`, because it isn't keyed by one household.
- One row per subscription. A subscription with no metric (what Device detail's Follow creates)
  shows every value the device reports (power for non-sensors, then temperature, humidity,
  motion, battery); one with a metric shows that value. FAULT and OFFLINE show the badge and the
  backend's status message; OFFLINE shows no values. A deleted device shows "Removed device", and
  subscriptions in a household the user has left (the backend keeps them but stops pushing) go in a
  last "Households you’ve left" group. Every row has Unfollow (`DELETE /subscriptions/{id}`).
- The device name links to Device detail only for the current household (that page looks devices
  up there).
- **Live:** the page opens its own STOMP connection (`useFollowFeed` → `connectFollowFeed` in
  `lib/liveFeed.js`), because the shell's feed covers only the current household. It subscribes to
  `/topic/users/{userId}/readings` (readings of followed devices, from every household) and to
  `/topic/homes/{id}/devices` of each followed household (status changes). "Updated HH:MM:SS" is the
  time of the last pushed reading. A reconnect, or a pushed followed device the page hasn't loaded,
  refetches. The connection code is shared with the home feed (`connectTopics`).
- Left out on purpose (no data): the sparklines and motion bars (no reading-history endpoint),
  "since 21:41" fault times (not in `DeviceDto`), and the design's footnote that followed devices
  notify you about status changes (the backend only pushes readings to followers; notifications
  are for critical alerts).

## Your households (`/households`)

- Built from the design's *Household switcher + create* artboard (the switcher popover itself is the
  top bar's `HouseholdMenu`). Any signed-in user, any role, including someone with no household yet.
- Cards: every household from `/me`, with its mark, the user's role there, floors · rooms · devices,
  live draw (hidden for guests, as in the design) and one badge for what most needs attention: open
  CRITICAL alerts, else FAULT devices, else OFFLINE ones. The current household is outlined. Clicking
  a card makes it current (`selectHousehold`) and opens the dashboard.
- Data: `useHouseholdsOverview` loads `/floors` and `/alerts` of every household in parallel (both are
  open to guests). A household that fails to load says so on its card; the others still show.
  Only the current household is live: a device or alert push, or a reconnect, refetches. Readings
  don't, so the watts are as of the last refetch.
- Create: name (1 to 80 characters, `CreateHouseholdRequest`) and an optional first floor
  (`createHouseholdFormSchema`). `POST /households`, then `POST /homes/{id}/floors` if a floor was
  given. The new household becomes current and the page goes to `/`, which re-runs `/me`. If only
  the floor fails, the page stays, says the household was created and links to Rooms, so the form
  can't create it twice.
- Joining: there is no join flow. The backend has no invites; an owner adds an existing account by
  email (Household settings), and it shows up on the next `/me`.
- Left out on purpose (not in the API): the design's time zone (always Cairo, backend-wide) and
  currency fields, and the guest's access window on their card ("09:00–18:00", which would need
  `GET /households/{id}` per guest household).

## Known gaps / open decisions

- **Command history is in memory (backend):** `CommandInvoker` keeps each home's stack in a
  `HashMap`, so the history and Undo are lost when the backend restarts, and the 7/30-day ranges
  only reach back to the last restart. A persisted command log would fix both.


- **M3 contract change (backend `2a94f95`, 2026-12-15):** `/floors` lost its devices and watts,
  groups lost nesting (back since `c701d34`, as `parentGroupId`) and the remove-device endpoint, scenes lost `PUT` and `stepList`, and
  `/commands` became `/history` without device ids. The frontend was adapted (see the sections
  above) and `../nexa-home-backend/docs/api.md` updated to the new endpoints. Removing a device
  from a group can't be undone in the UI yet (re-adding needs the group edit form).

- **WebSocket auth (backend):** `/ws/**` is `permitAll` and nothing checks subscriptions, so anyone
  who can reach the server can read any home's live topics. The backend needs a `ChannelInterceptor`
  that validates the JWT on CONNECT and household membership on SUBSCRIBE. The client already
  sends the token.
- **Acknowledge isn't pushed:** the backend publishes alerts when raised, escalated or resolved,
  not when acknowledged, so another member's acknowledgement shows only after a refetch.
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
- **Tests:** none. The standard expects Testing Library tests for critical flows (login,
  route guard) and unit tests for `lib/` and `schemas/`.
