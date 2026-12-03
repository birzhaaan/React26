# Dastarkhan — Meal Plan Studio

React end-term project · KBTU

A meal planner built on a catalogue of **159 recipes from 23 cuisines**. You browse
and filter the catalogue, schedule recipes into concrete days and meal slots of a
week, and the app returns one consolidated shopping list with quantities scaled to
how many people you are feeding and duplicate ingredients merged across recipes.

- **Live app:** https://birzhaaan.github.io/React26/Endterm/
- **Repository:** https://github.com/birzhaaan/React26/tree/main/Endterm

---

## The idea

Recipe sites answer “what can I cook with chicken?”. They do not answer the
question that follows: “so what am I cooking all week, and what do I need to buy?”

Dastarkhan treats the **plan** as the real object rather than the recipe. A plan is
one week — seven days times three meal slots, twenty-one slots in total. Recipes are
booked into those slots, and the app does the arithmetic the cook would otherwise do
by hand:

- ingredient quantities are scaled by `entry servings ÷ recipe servings`
- identical `name + unit` pairs are merged across every scheduled recipe
- the merged list is grouped by supermarket aisle

So three recipes that each need an onion become one line: **Onion — 6 pcs**.

---

## Setup

```bash
git clone https://github.com/birzhaaan/React26.git
cd React26/Endterm
npm install

cp .env.example .env     # then fill in your Firebase keys
npm run dev              # http://localhost:5173/React26/Endterm/
```

### Environment variables

All configuration is build-time (`VITE_` prefix), listed in `.env.example`:

| Variable | Description |
|---|---|
| `VITE_FIREBASE_API_KEY` | Web API key from the Firebase console |
| `VITE_FIREBASE_AUTH_DOMAIN` | `your-project.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project id |
| `VITE_FIREBASE_STORAGE_BUCKET` | `your-project.appspot.com` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Numeric sender id |
| `VITE_FIREBASE_APP_ID` | `1:…:web:…` |

Firebase web API keys are public by design; access is controlled by the
Authentication settings and by `firestore.rules`, not by hiding the key.

### Firebase setup

1. **Authentication → Sign-in method →** enable *Email/Password*.
2. **Authentication → Settings → Authorized domains →** add `birzhaaan.github.io`.
3. **Firestore Database →** create a database in production mode.
4. **Firestore → Rules →** paste `firestore.rules` from this folder and publish.

### Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run deploy` | Build and publish `dist/` to the `Endterm` folder of `gh-pages` |
| `npm run gen:data` | Regenerate `src/data/recipes.json` from the seed table |
| `npm run gen:icons` | Regenerate the PWA icons |

---

## API documentation

The app is backed by a **Fake API** built out of separate service modules. Every
operation returns a Promise, simulates network latency, accepts an `AbortSignal`,
throws typed `ApiError`s with HTTP-style status codes, and is driven entirely by
query parameters. Filtering, sorting and pagination all happen inside the API — a
caller receives one page, never the whole collection.

### Resource 1 — Recipes (primary entity, 159 records)

`src/api/recipesApi.js`

| Endpoint | Function | Notes |
|---|---|---|
| `GET /recipes?…` | `listRecipes(params, { signal })` | search, 6 filters, sorting, pagination |
| `GET /recipes/:id` | `getRecipeById(id, { signal })` | 404 for unknown id, 400 for invalid id |
| `GET /recipes?id=1,2,3` | `getRecipesByIds(ids)` | batch lookup for plans and favourites |
| `GET /recipes/facets` | `getFacets()` | filter options and value ranges |

Query parameters: `q`, `cuisine`, `category`, `difficulty`, `tag`, `maxMinutes`,
`maxCalories`, `vegetarian`, `sort`, `order`, `page`, `pageSize`.

**Recipe model**

```
id, slug, title, cuisine, category, minutes, difficulty, difficultyLevel,
servings, calories, rating, reviews, isVegetarian, spiceLevel,
ingredients: [{ name, amount, unit }], steps: string[], tags: string[],
summary, addedAt
```

The list endpoint returns a lighter projection than the details endpoint, so list
and details really are two separate requests.

### Resource 2 — Meal plans (secondary entity, full CRUD)

`src/api/plansApi.js` — stored in Firestore at `users/{uid}/plans/{planId}`.

| Endpoint | Function |
|---|---|
| `GET /users/:uid/plans` | `listPlans(uid)` |
| `GET /users/:uid/plans/:id` | `getPlan(uid, planId)` |
| `POST /users/:uid/plans` | `createPlan(uid, draft)` |
| `PATCH /users/:uid/plans/:id` | `updatePlan(uid, planId, patch)` |
| `DELETE /users/:uid/plans/:id` | `deletePlan(uid, planId)` |

**MealPlan model:** `id, title, goal, startDate, servings, notes, entries[],
createdAt, updatedAt`. Validation lives in `validatePlan()` and runs both in the
form and in the API.

### Resource 3 — Planner (the custom business feature)

`src/api/plannerApi.js` — the operation that connects recipes to plans.

| Endpoint | Function |
|---|---|
| `POST /users/:uid/plans/:id/entries` | `scheduleRecipe()` — books a recipe into a day + slot, rejects a double booking with 409 |
| `PATCH /users/:uid/plans/:id/entries/:entryId` | `rescheduleEntry()` — change servings or move the meal |
| `DELETE /users/:uid/plans/:id/entries/:entryId` | `unscheduleRecipe()` |
| `GET /users/:uid/plans/:id/shopping-list` | `generateShoppingList()` — scales, merges and groups by aisle |

**PlanEntry model:** `id, recipeId, recipeTitle, cuisine, category, minutes,
calories, isVegetarian, day (0–6), slot, servings, addedAt`.

### Resource 4 — Favourites (personalised data)

`src/api/favoritesApi.js` — `users/{uid}/meta/favorites`. Guests get a local list
that is merged into the account the first time they sign in.

---

## Implemented features

### Routing

- `HashRouter` with nested routes and four layout routes: `RootLayout` (shell),
  `ProtectedLayout` (auth guard), `GuestOnlyLayout`, `PlansLayout`.
- Dynamic routes `/recipes/:id` and `/plans/:planId`.
- Custom 404 page for any unmatched path.
- Eight pages are code-split with `React.lazy` + `Suspense`: About, Signup,
  RecipeDetails, Dashboard, Plans, PlanDetails, Profile, Offline, NotFound.

Hash routing is deliberate: the app is served from a GitHub Pages **subfolder**,
where `/React26/Endterm/recipes/12` would be resolved by the static host and return
a 404 before React ever loaded.

### Pages

| Route | Page | Access |
|---|---|---|
| `/` | Home | public |
| `/about` | About | public |
| `/login` | Login | guests only |
| `/signup` | Signup | guests only |
| `/recipes` | Items list | public |
| `/recipes/:id` | Item details (14 fields) | public |
| `/dashboard` | Dashboard | **authenticated** |
| `/plans` | Secondary entity management | **authenticated** |
| `/plans/:planId` | Plan detail, week grid, shopping list | **authenticated** |
| `/profile` | Profile + favourites | **authenticated** |
| `/offline` | Offline notice | public |
| `*` | 404 | public |

### Search, filtering and pagination

- Debounced search (400 ms) over title, cuisine, category, tags and ingredients.
- Six filters: cuisine, category, difficulty, diet, max cooking time, max calories,
  plus quick tag chips.
- Sorting by five fields (rating, time, calories, name, date added), both directions.
- Pagination with a configurable page size (6 / 12 / 24).
- Everything is synchronised with the URL through `useSearchParams`, so refreshing,
  sharing the link or pressing Back reproduces the exact result set.
- Unchanged queries are served from an in-memory cache instead of re-requesting.
- Out-of-order responses are discarded by an incrementing request id, and each new
  query aborts the previous one.

### Authentication

Firebase Authentication with email and password. Signup validates the email format,
confirms the password and enforces at least 8 characters, one number and one special
character, with a live strength meter. The session persists across reloads;
`ProtectedLayout` waits for Firebase to restore it before deciding to redirect, and
sends the user back to the page they wanted after login.

### Personalised data

Plans and favourites are stored per user in Firestore and survive logout and login.
Firestore rules scope every document to its owner. Guests may save recipes locally;
those are merged into the account on first sign-in.

### State management and custom hooks

Redux Toolkit with four slices — `auth`, `plans`, `favorites`, `ui`. Six custom
hooks:

| Hook | Role |
|---|---|
| `useDebounce` | holds a fast-changing value still |
| `useRecipes` / `useRecipe` | data fetching with loading / error / empty states and stale-response protection |
| `useRecipeQuery` | binds search, filters, sorting and pagination to the URL |
| `useMealPlans` | business logic for plans and scheduling |
| `useShoppingList` | runs the consolidation step |
| `useFavorites`, `useOnlineStatus`, `useRecipeCollection`, `useInstallPrompt` | personalised data, connectivity, batch loads, install prompt |

`createSelector` memoises the cross-plan dashboard aggregate; `condition` on
`fetchPlans` skips redundant requests; `useCallback` and `useMemo` keep the planner
dialog and the week grid from recomputing on every keystroke.

### PWA and offline support

- `public/manifest.webmanifest` with name, description, three icons (including a
  maskable one), `standalone` display, theme colours and app shortcuts.
- Hand-written service worker (`public/sw.js`) with three caches and two strategies:
  **cache-first** for hashed build assets, **network-first with cache fallback** for
  navigations and data. Old caches are deleted on activate.
- A dedicated `public/offline.html` is served when a navigation fails and nothing is
  cached, plus an in-app `/offline` route.
- Online/offline indicator in the navbar and a banner that also confirms reconnection.
- Because the catalogue and all illustrations are local, every recipe stays readable
  with no connection at all.

### UI

Responsive from 320 px to desktop, dark "steppe" theme, reusable cards, forms,
dialogs, loading skeletons, empty and error states, toast feedback on every
mutation, keyboard-accessible dialogs, skip link and `prefers-reduced-motion` support.

Dish illustrations are **generated** from each recipe's id — a deterministic SVG
plate rather than a downloaded photograph, which is what keeps the catalogue fully
functional offline.

---

## Project structure

```
src/
├── api/              # Fake API: transport, resources, business operations
│   ├── http.js           # latency, abort, typed errors, response cache
│   ├── recipesApi.js     # resource 1 — recipes
│   ├── plansApi.js       # resource 2 — meal plans (Firestore CRUD)
│   ├── plannerApi.js     # resource 3 — scheduling + shopping list
│   └── favoritesApi.js   # resource 4 — personalised data
├── components/       # reusable presentational components
├── data/             # generated catalogue (recipes.json, taxonomy.json)
├── hooks/            # the custom hooks listed above
├── layouts/          # RootLayout, ProtectedLayout, GuestOnlyLayout, PlansLayout
├── pages/            # one file per route
├── providers/        # AuthProvider — Firebase listener → Redux
├── pwa/              # service worker registration
├── services/         # firebase, authService, storageService
├── store/            # Redux Toolkit slices
├── App.jsx           # route map
├── main.jsx          # providers + router + service worker
└── index.css         # design system
public/
├── sw.js  offline.html  manifest.webmanifest  icons/
scripts/              # dataset and icon generators
firestore.rules       # per-user security rules
```

Architecture rule enforced throughout: components render and handle interaction,
hooks hold feature logic, services and the API hold requests, transformations and
persistence. `localStorage` is touched in exactly one file, `storageService.js`.

---

## Deployment

Published to GitHub Pages from the `Endterm` subfolder:

```bash
npm run deploy
```

`vite.config.js` sets `base: '/React26/Endterm/'` so every asset resolves under the
subfolder, and `gh-pages -d dist -e Endterm` publishes the build without touching the
other homework folders in the repository.
