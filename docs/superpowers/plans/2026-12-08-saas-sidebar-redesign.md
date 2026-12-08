# SaaS Sidebar Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. REQUIRED: follow the project skill `.claude/skills/redesigning-vue-saas-layout/SKILL.md`.

**Goal:** Replace the top navigation with a light, grouped left sidebar and make every page share one token-based card, table and spacing style.

**Architecture:** Design tokens in `client/src/styles/tokens.css`; `App.vue` becomes a two-column grid (sidebar + content column); `FilterBar` becomes the sticky toolbar of the content column; views keep their templates and scripts and only lose scoped overrides and literals.

**Tech Stack:** Vue 3, vue-router 4, Vite 8, plain CSS (custom properties, grid, container queries). No new dependency.

**Spec:** `docs/superpowers/specs/2026-12-08-saas-sidebar-redesign-design.md`

## Global Constraints

- Light sidebar, white, 1px `var(--color-border)` right border; active item `--color-accent-soft` background, `--color-accent` text, 3px accent bar on the left.
- Nav groups: Overview (no heading); Operations: Inventory, Orders, Demand Forecast; Analytics: Finance (`/spending`), Reports.
- Cards: `#fff`, 1px `var(--color-border)`, `var(--shadow-sm)`, `var(--radius-lg)` (12px), padding `var(--space-6)`.
- Accent `#2563eb`. Sidebar 248px; rail 72px at 768-1023px; drawer under 768px with a 56px top bar.
- No change to data loading, filter logic, routes, API calls, emits. No new npm package. No emoji. Inline SVG icons, 20px, `stroke="currentColor"`, stroke-width 1.75.
- Every `.vue` file is written or changed by the vue-expert subagent. Non-obvious logic gets a comment.
- Nothing is committed; work stays on branch `feature/saas-sidebar-layout`.

## Review Focus

- Japanese labels are longer: sidebar items and the toolbar must ellipsize or wrap, never overflow.
- At 1024px the content column is 776px: Dashboard and Spending grids must collapse instead of scrolling sideways.
- Profile and language menus in the sidebar footer must open upward (rail: to the right) and not be clipped.
- Modals (z-index 1000/2000 today) must cover the sidebar and the drawer after moving to `--z-*`.
- Filters must still refetch on change after `FilterBar` moves.

---

### Task 1: Tokens and branch (main session)

**Files:** Create `client/src/styles/tokens.css` (copy of the skill's file); Modify `client/src/main.js` (add `import './styles/tokens.css'` before `createApp`).

- [ ] `git checkout -b feature/saas-sidebar-layout`
- [ ] Copy the tokens file, add the import.
- [ ] Verify: `npm run build` in `client/` passes; the app looks unchanged.

### Task 2: Shell (vue-expert, agent A)

**Files:**
- Create: `client/src/composables/useSidebar.js`, `client/src/components/AppSidebar.vue`, `client/src/components/AppTopbar.vue`
- Modify: `client/src/App.vue`, `client/src/components/FilterBar.vue`, `client/src/components/LanguageSwitcher.vue`, `client/src/components/ProfileMenu.vue`, `client/src/locales/en.js`, `client/src/locales/ja.js`

**Interfaces:**
- Produces: `useSidebar()` returning `{ isDrawerOpen, openDrawer(), closeDrawer(), toggleDrawer(), isRail, isMobile }` (module-level singleton like `useFilters`; `isRail`/`isMobile` from `matchMedia('(min-width:768px) and (max-width:1023.98px)')` and `'(max-width:767.98px)'`).
- Produces: i18n keys `nav.reports`, `nav.sections.operations`, `nav.sections.analytics`, `nav.mainNavigation`, `nav.openMenu`, `nav.closeMenu`, `filters.reset` (en and ja).
- `AppSidebar` emits `show-profile-details` and `show-tasks` (re-emitted from `ProfileMenu`); `App.vue` keeps its modal and tasks script unchanged.

- [ ] `App.vue`: template = `.app-shell` grid (`var(--sidebar-w) minmax(0,1fr)`, rail `var(--sidebar-w-collapsed)`, one column under 768px) with `AppSidebar`, drawer backdrop, `.app-main` (`AppTopbar`, `FilterBar`, `<main class="main-content">`). Remove `.top-nav`, `.nav-*`, `.logo`, `.subtitle` CSS. Global classes (`.page-header`, `.stats-grid`, `.stat-card`, `.card`, `.card-header`, `.card-title`, tables, `.badge.*`, `.loading`, `.error`) switch to tokens with the card spec above; `:focus-visible` uses `--focus-ring`; `.main-content` max-width `--content-max`, padding `--space-8` (≥1280), `--space-6` (768-1279), `--space-4` (<768), `container-type: inline-size`.
- [ ] `AppSidebar.vue`: `<aside id="app-sidebar">` 64px brand header, `<nav :aria-label>` built from one array `{ to, labelKey, icon, section }` with `router-link` + `exact-active-class="is-active"` (Overview uses exact), footer with `LanguageSwitcher` and `ProfileMenu`. Sticky `top:0; height:100dvh`; only the nav scrolls. Drawer under 768px: fixed, `translateX(-100%)` → 0, `--z-drawer`, `inert` when closed, closes on route change and Escape, focus to first link on open.
- [ ] `AppTopbar.vue`: visible under 768px only; hamburger with `aria-expanded`, `aria-controls="app-sidebar"`, label from `nav.openMenu`; brand name.
- [ ] `FilterBar.vue`: sticky `top: 0` (content column), `min-height: 64px`, `z-index: var(--z-topbar)`, wraps (`gap: var(--space-2) var(--space-4)`), inner width aligned with `.main-content`; not sticky under 768px. Reset button label from `filters.reset`. Script untouched.
- [ ] `LanguageSwitcher.vue`, `ProfileMenu.vue`: full-width footer rows; `compact` prop (rail) hides labels visually; menus open upward (`bottom: calc(100% + 8px)`), to the right in compact mode; `z-index: var(--z-dropdown)`. Emits and logic untouched.
- [ ] Verify: `npm run build` passes; sidebar visible at 1440, rail at 900, drawer at 390.

### Task 3: Views and modals consistency pass (vue-expert, agent B)

**Files:** Modify `client/src/views/Dashboard.vue`, `Inventory.vue`, `Orders.vue`, `Spending.vue`, `Demand.vue`, `Reports.vue`; `client/src/components/TasksModal.vue`, `ProfileDetailsModal.vue`, `InventoryDetailModal.vue`, `BacklogDetailModal.vue`, `CostDetailModal.vue`, `ProductDetailModal.vue`. Styles only.

**Interfaces:** Consumes the tokens from Task 1 and the global classes from Task 2 (same class names as today).

- [ ] Delete scoped redefinitions of global classes: `Reports.vue` (`.card`, `.card-header`, `.card-title`, `.stats-grid`, `.stat-card`, `.stat-label`, `.stat-value`, `.badge`, `.loading`, `.error`), `Inventory.vue` (`.page-header`, `.card-title`, `.card-header`), `Dashboard.vue` (`.page-header`).
- [ ] Shrinkable widths: `Spending.vue .two-column-grid` → `minmax(min(450px,100%),1fr)`; `Inventory.vue .search-box` → `min-width: min(300px,100%)`; `Dashboard.vue .charts-grid` and `.order-health-container` → one column under `@container (max-width: 900px)`.
- [ ] Replace color, spacing, radius and shadow literals with tokens; Dashboard KPI cards follow the card spec; `TasksModal.vue` purple `#667eea`/`#764ba2` → accent.
- [ ] Modals: `.modal-overlay` `z-index: var(--z-modal)`; any dropdown `var(--z-dropdown)`.
- [ ] Verify: `npm run build` passes; no template or script diff (`git diff` shows only `<style>` hunks in these files).

### Task 4: Verification (main session)

- [ ] `npm run build` in `client/`; `cd tests && uv run pytest -q` still passes.
- [ ] Playwright: 6 routes × 1440/1024/390 × en/ja screenshots; `document.documentElement.scrollWidth <= document.documentElement.clientWidth` on each; console has no errors.
- [ ] Drawer: opens, closes on Escape, backdrop and route change; footer menus not clipped; Profile details and My tasks modals cover the sidebar; filters refetch.
- [ ] code-reviewer agent on the diff; fix findings.
