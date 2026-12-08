---
name: redesigning-vue-saas-layout
description: Use when asked to redesign, modernize or restyle a Vue 3 app's UI as a SaaS-style dashboard, to replace a top navigation bar with a left sidebar, or to make spacing and visual polish consistent across views.
---

# Redesigning a Vue 3 UI into a SaaS sidebar layout

## Overview

A redesign changes layout and styling, never behavior. Core principle: **tokens first, shell second, views last, screenshots before and after.** Restyling views before design tokens exist only moves the inconsistency around.

**Not for:** a single component tweak, or an app built on a component library (Vuetify, PrimeVue, Quasar): theme the library instead.

## 1. Before touching code

1. Read the repo's instructions (`CLAUDE.md`, `.claude/agents/`). Their rules win over this skill: mandatory subagents for `.vue` files, brand colors, no-emoji rules, comment rules, design approval before building.
2. Inventory the current shell: every item in the header and in any bar under it (logo, route links, filters, language, profile, notifications). Fill the placement table below. Nothing gets dropped.
3. Audit the traps a sidebar exposes. Each hit goes on the to-do list:

   | Look for | Command (run in `src`) | Why it breaks |
   |---|---|---|
   | Hardcoded colors | `grep -rohE "#[0-9a-fA-F]{6}\b" . \| sort \| uniq -c \| sort -rn` | Become the tokens; rare ones are off-palette |
   | Sticky or fixed offsets | `grep -rnE "position: ?(sticky\|fixed)\|top: ?[0-9]+px" .` | Bars offset by the old header height (`top: 70px`) |
   | Shared classes redefined per view | global class names (`.card`, `.page-header`, `.badge`...) inside `<style scoped>` | The real cause of inconsistent spacing |
   | Widths that cannot shrink | `grep -rnE "min-width: ?[0-9]{3}px\|minmax\([0-9]{3}px\|repeat\([0-9]+, ?1fr\)" .` | Overflow once the sidebar takes 248px |
   | Existing stacking | `grep -rn "z-index" .` and `Teleport` | Two z-index scales hide modals or menus |

4. Screenshot every route at 1440px and 390px wide, in every locale. These are the BEFORE images.

## 2. Target layout

```
+-------------+------------------------------------------------+
| Logo        | Sticky toolbar 64px: filters (+ title, actions) |
|-------------+------------------------------------------------|
| Nav         |                                                |
|  [i] Page   |  Content: max-width 1440px, padding --space-8  |
|  [i] Page   |                                                |
| ----------- |                                                |
| Language    |                                                |
| Profile     |                                                |
+-------------+------------------------------------------------+
  248px (72px rail)
```

| Item in the old top nav | New home |
|---|---|
| Logo / app name | Sidebar header, same height as the toolbar (64px) |
| Route links | Sidebar nav: icon + label, active item = soft accent background, 3px accent bar, `aria-current="page"` |
| Global filters | Sticky toolbar at the top of the content column |
| Language, settings | Sidebar footer, or toolbar right if the width budget allows |
| Profile / avatar menu | Sidebar footer (menu opens upward; to the right in rail mode), or toolbar right |

**Width budget decides the toolbar.** Content width = viewport - sidebar (1440 - 248 = 1192px). If the filters alone fill it, language and profile go to the sidebar footer. Don't add a page title the views already show.

**Breakpoints:** 1024px and up: sidebar always visible. 768-1023px: 72px rail, labels kept for screen readers and as `title`. Under 768px: off-canvas drawer, opened by a hamburger in a slim 56px top bar.

## 3. Implementation order

1. **Tokens.** Copy `tokens.css` (this directory) to `src/styles/tokens.css`, import it in `main.js`. Set `--color-accent` to the app's existing primary color. No visual change yet.
2. **Shell.** Create `AppSidebar.vue` (and the mobile `AppTopbar.vue`); make `App.vue` a grid (`grid-template-columns: var(--sidebar-w) minmax(0, 1fr)`).
   - Sidebar `position: sticky; top: 0; height: 100dvh`. Only the nav region gets `overflow-y: auto`; scrolling the whole sidebar clips footer menus.
   - Links from one route array, `router-link` with `exact-active-class` (it sets `aria-current` itself) instead of `$route.path ===` checks.
   - Keep every existing emit, modal and i18n key wired as before.
   - Re-base the sticky offsets found in the audit to `top: 0` of the content column.
3. **Drawer (under 768px).** Hamburger with `aria-expanded` and `aria-controls`; focus goes to the first link on open and back to the hamburger on close; `inert` while closed; body scroll locked while open; closes on route change, Escape and backdrop click.
4. **Overlays.** Put every existing modal, dropdown and drawer z-index on the `--z-*` scale from `tokens.css`. One scale only.
5. **Global shared classes** (cards, tables, badges, stat cards, page headers) switch to tokens.
6. **Views, one at a time** (CSS only, no data or script changes):
   - Delete scoped redefinitions of shared classes so the global ones apply.
   - Rigid widths: `minmax(min(450px, 100%), 1fr)`, `min-width: min(300px, 100%)`.
   - The sidebar changes the content width without changing the viewport: give `main` `container-type: inline-size` and use `@container` for in-page breakpoints.
   - Replace color, spacing, radius and shadow literals, off-palette colors included, with tokens.
7. **Icons:** inline SVG, 20px, `stroke="currentColor"`, stroke width 1.75. No emoji; no new icon package unless the user agrees.
8. **Labels:** new or hardcoded labels go through the app's i18n.

## 4. Verification before saying done

- `npm run build` passes; the browser console shows no errors on any route.
- Screenshots of every route at 1440, 1024 and 390px, in every locale: correct active item, toolbar lined up with the sidebar header, long translations fit or end in "...".
- No horizontal scroll on any route at any width: `document.documentElement.scrollWidth <= document.documentElement.clientWidth`.
- Drawer: opens, closes three ways, returns focus; links not tabbable while it is closed. Footer menus are not clipped; modals cover the sidebar and the drawer.
- Keyboard: Tab reaches every nav item and footer control with a visible focus ring.
- Every placement-table item is still reachable and works (filters refetch, language switches, profile menu opens).
- Compare with the BEFORE screenshots: same data on every page.

## Common mistakes

| Mistake | Fix |
|---|---|
| Restyling views before tokens exist | Tokens first; views reference them |
| Filters, profile or language lost when the header goes | Placement table, checked at the end |
| Filter bar still sticky at the old header height | Re-base audited offsets to `top: 0` |
| Views still look different after the token pass | Delete scoped redefinitions of shared classes |
| Grid overflows only when the sidebar is open | `min()` inside `minmax`, container queries |
| Profile or language menu cut off in the sidebar | Only the nav region scrolls |
| Modals under the drawer, or two z-index systems | Every overlay on the `--z-*` scale |
| Toolbar crammed with title, filters, language, profile | Width budget; move the extras to the sidebar footer |
| `position: fixed` sidebar plus `margin-left` hacks | Sticky sidebar inside a CSS grid |
| Fetch or routing logic "cleaned up" on the way | Layout and styles only |
| "Looks good" with no screenshots | Screenshot matrix, before and after, every locale |
