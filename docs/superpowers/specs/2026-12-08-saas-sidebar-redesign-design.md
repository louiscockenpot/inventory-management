# SaaS sidebar redesign: design

Date: 2026-12-08. Status: awaiting approval.

## Intent

Give the Factory Inventory app a modern SaaS look for the workshop demo: a left sidebar instead of the top navigation bar, one consistent card style, consistent spacing. Built with the project skill `redesigning-vue-saas-layout`.

## Goals, non-goals, anti-goals

- **Goals:** left sidebar navigation; shared design tokens; identical card, table, badge and page-header styling on every page; works at desktop, tablet and phone widths; English and Japanese.
- **Non-goals:** no change to data loading, filters logic, routes, API or backend; no new npm dependency; no fix for the existing gaps (missing `/api/tasks`, unrouted `Backlog.vue`, unwired purchase-order modal).
- **Anti-goals:** a feature lost with the old header (filters, language, profile, tasks); horizontal scrolling; modals or menus hidden behind the sidebar; pages showing different data than before.

## Approaches

| Approach | Trade-off | Verdict |
|---|---|---|
| A. Tokens-first restyle following the skill | Touches many `.vue` files, but keeps every template and script intact | **Chosen** |
| B. Adopt a UI library (PrimeVue, Vuetify) | Fast polish, but new dependencies and rewritten templates | Rejected: breaks "no new dependency" and the logic-free scope |
| C. Restyle each view in place, no tokens | Smallest diff, but the inconsistency comes back | Rejected: fails the consistency goal |

## Decisions taken by the user (2026-12-08)

- Light sidebar: white, right border, active page on soft blue with a 3px blue bar.
- Grouped navigation: Overview; **Operations**: Inventory, Orders, Demand Forecast; **Analytics**: Finance, Reports.
- Cards: white, 1px `#e2e8f0` border, soft shadow, 12px radius, on every page.
- Accent: keep `#2563eb`.

## Calls made by Claude (open to correction)

- **Layout:** sidebar 248px, 72px icon rail from 768 to 1023px, off-canvas drawer under 768px with a 56px top bar holding the hamburger.
- **No desktop top bar:** the 4 filters fill the content width (1192px at 1440). `FilterBar` becomes a 64px sticky toolbar at the top of the content column, aligned with the 64px sidebar header. Language and profile move to the sidebar footer; their menus open upward, or to the right in rail mode.
- **Tokens:** the skill's `tokens.css` copied to `client/src/styles/tokens.css`, imported in `main.js`. Every modal and dropdown z-index (today 1000 and 2000) moves to the `--z-*` scale.
- **Consistency pass:** delete per-view redefinitions of shared classes (`Reports.vue`, `Inventory.vue`, `Dashboard.vue`); make rigid widths shrinkable (`Spending.vue`, `Inventory.vue`, `Dashboard.vue` grids); container queries on the content area; off-palette purple in `TasksModal.vue` becomes the accent.
- **Icons:** inline SVG, 20px, `currentColor`; no icon package, no web-font download.
- **i18n:** new keys in `en.js` and `ja.js` for Reports, the two group names and the accessibility labels.
- **Repo rules:** every `.vue` change goes through the vue-expert subagent; non-obvious logic (sidebar and drawer state) gets comments.
- **Testing:** the client has no test runner and the change is styling plus a small UI-state composable, so verification is the skill's checklist: `npm run build`, Playwright screenshots of the 6 pages at 1440/1024/390px in English and Japanese, no horizontal scroll, drawer and keyboard checks, same data as the before screenshots. Backend tests must still pass. No Vitest added.
- **Git:** work on a local branch `feature/saas-sidebar-layout`; nothing committed or pushed without the user's go-ahead (public repo).

## Left to the builder

Exact icon glyphs, exact type sizes within the token scale, transition details.
