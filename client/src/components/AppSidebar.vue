<template>
  <!--
    One element, three layouts (see useSidebar): full sidebar, icon rail, off-canvas drawer.
    The drawer is the same <aside>, moved off screen with a transform; `inert` keeps its
    links out of the tab order and the accessibility tree while it is closed.
  -->
  <aside
    id="app-sidebar"
    ref="sidebarEl"
    class="sidebar"
    :class="{ 'is-rail': isRail, 'is-drawer': isMobile, 'is-open': isDrawerOpen }"
    :inert="isMobile && !isDrawerOpen"
  >
    <div class="sidebar-header">
      <span class="brand-mark" aria-hidden="true">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M21 8l-9-5-9 5v8l9 5 9-5z" />
          <path d="M3 8l9 5 9-5" />
          <path d="M12 13v8" />
        </svg>
      </span>
      <div class="brand-text" :class="{ 'visually-hidden': isRail }">
        <h1 class="brand-name">{{ t('nav.companyName') }}</h1>
        <span class="brand-subtitle">{{ t('nav.subtitle') }}</span>
      </div>
      <button
        v-if="isMobile"
        type="button"
        class="close-btn"
        :aria-label="t('nav.closeMenu')"
        @click="closeDrawer"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M6 6l12 12" />
          <path d="M18 6L6 18" />
        </svg>
      </button>
    </div>

    <!-- Only this region scrolls: scrolling the whole sidebar would clip the footer menus. -->
    <nav class="sidebar-nav" :aria-label="t('nav.mainNavigation')">
      <div v-for="group in groups" :key="group.key" class="nav-group">
        <!-- In rail mode the heading stays for screen readers; a divider replaces it visually. -->
        <p
          v-if="group.titleKey"
          class="nav-heading"
          :class="{ 'visually-hidden': isRail }"
        >
          {{ t(group.titleKey) }}
        </p>
        <ul class="nav-list">
          <li v-for="item in group.items" :key="item.to">
            <!-- exact-active-class also sets aria-current="page" on the active link. -->
            <router-link
              :to="item.to"
              class="nav-link"
              exact-active-class="is-active"
              :title="isRail ? t(item.labelKey) : undefined"
              @click="closeDrawer"
            >
              <svg
                class="nav-icon"
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.75"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path v-for="d in item.icon" :key="d" :d="d" />
              </svg>
              <span class="nav-label" :class="{ 'visually-hidden': isRail }">
                {{ t(item.labelKey) }}
              </span>
            </router-link>
          </li>
        </ul>
      </div>
    </nav>

    <div class="sidebar-footer">
      <LanguageSwitcher :compact="isRail" />
      <ProfileMenu
        :compact="isRail"
        @show-profile-details="onShowProfileDetails"
        @show-tasks="onShowTasks"
      />
    </div>
  </aside>
</template>

<script setup>
import { ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from '../composables/useI18n'
import { useSidebar } from '../composables/useSidebar'
import LanguageSwitcher from './LanguageSwitcher.vue'
import ProfileMenu from './ProfileMenu.vue'

const emit = defineEmits(['show-profile-details', 'show-tasks'])

const { t } = useI18n()
const route = useRoute()
const { isDrawerOpen, closeDrawer, isRail, isMobile } = useSidebar()

const sidebarEl = ref(null)

// Icons are 24x24 stroke paths; the <svg> wrapper in the template sets size and stroke.
// `section: null` = top level (Overview, no heading).
const navItems = [
  {
    to: '/',
    labelKey: 'nav.overview',
    section: null,
    icon: ['M3 3h7v9H3z', 'M14 3h7v5h-7z', 'M14 12h7v9h-7z', 'M3 16h7v5H3z']
  },
  {
    to: '/inventory',
    labelKey: 'nav.inventory',
    section: 'operations',
    icon: ['M21 8l-9-5-9 5v8l9 5 9-5z', 'M3 8l9 5 9-5', 'M12 13v8']
  },
  {
    to: '/orders',
    labelKey: 'nav.orders',
    section: 'operations',
    icon: [
      'M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2',
      'M9 2h6v4H9z',
      'M8 12h8',
      'M8 16h5'
    ]
  },
  {
    to: '/demand',
    labelKey: 'nav.demandForecast',
    section: 'operations',
    icon: ['M3 17l6-6 4 4 8-8', 'M15 7h6v6']
  },
  {
    to: '/spending',
    labelKey: 'nav.finance',
    section: 'analytics',
    icon: [
      'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z',
      'M3 10h18',
      'M7 15h3'
    ]
  },
  {
    to: '/reports',
    labelKey: 'nav.reports',
    section: 'analytics',
    icon: [
      'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z',
      'M14 3v5h5',
      'M9 13h6',
      'M9 17h6'
    ]
  }
]

// Group the flat array by section, keeping first-seen order.
const groups = []
for (const item of navItems) {
  const key = item.section || 'overview'
  let group = groups.find((g) => g.key === key)
  if (!group) {
    group = { key, titleKey: item.section ? `nav.sections.${item.section}` : null, items: [] }
    groups.push(group)
  }
  group.items.push(item)
}

// Footer menu actions: the drawer would sit under the modal, so close it first.
const onShowProfileDetails = () => {
  closeDrawer()
  emit('show-profile-details')
}
const onShowTasks = () => {
  closeDrawer()
  emit('show-tasks')
}

// Drawer closes on route change (navigation by link, back button, or typed URL).
watch(() => route.fullPath, closeDrawer)

// On open, move focus into the drawer (first link). Wait one tick: `inert` is only
// removed when Vue patches the DOM, and inert elements cannot take focus.
watch(isDrawerOpen, async (open) => {
  if (!open) return
  await nextTick()
  sidebarEl.value?.querySelector('.nav-link')?.focus()
})

// Escape closes the drawer from anywhere. The listener is on document because focus may be
// on the page behind the drawer (e.g. the hamburger) rather than inside the sidebar.
const onKeydown = (event) => {
  if (event.key === 'Escape' && isDrawerOpen.value) closeDrawer()
}
onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.sidebar {
  position: sticky;
  top: 0;
  align-self: start;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: var(--sidebar-bg);
  border-right: 1px solid var(--color-border);
  z-index: var(--z-sidebar);
}

/* Drawer (< 768px): fixed and off screen until .is-open. The grid has a single column here,
   so a fixed element does not take a cell. */
.sidebar.is-drawer {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: min(var(--sidebar-w), 86vw);
  transform: translateX(-100%);
  transition: transform var(--transition);
  z-index: var(--z-drawer);
}

.sidebar.is-drawer.is-open {
  transform: none;
  box-shadow: var(--shadow-lg);
}

/* A footer menu is open while its button has focus: lift the whole sidebar to the dropdown
   level so the menu is not painted under the sticky toolbar. Last rule on purpose: it must
   win over the z-index rules above. */
.sidebar:focus-within {
  z-index: var(--z-dropdown);
}

.sidebar-header {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--space-3);
  height: var(--topbar-h);
  padding: 0 var(--space-4);
  border-bottom: 1px solid var(--color-border);
}

.sidebar.is-rail .sidebar-header {
  justify-content: center;
  padding: 0;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md);
  background: var(--color-accent);
  color: var(--color-surface);
}

.brand-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.brand-name {
  font-size: var(--text-base);
  font-weight: var(--weight-semibold);
  line-height: 1.3;
  color: var(--color-text);
}

.brand-subtitle {
  font-size: var(--text-xs);
  line-height: 1.3;
  color: var(--color-text-muted);
}

.brand-name,
.brand-subtitle {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.close-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 32px;
  height: 32px;
  background: none;
  border: none;
  border-radius: var(--radius-md);
  color: var(--color-text-muted);
  cursor: pointer;
  transition: background-color var(--transition);
}

.close-btn:hover {
  background: var(--sidebar-item-hover);
  color: var(--color-text);
}

.sidebar-nav {
  flex: 1;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  padding: var(--space-3);
}

.nav-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  list-style: none;
}

.nav-heading {
  padding: var(--space-4) var(--space-3) var(--space-1);
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Rail: no room for headings, so groups are separated by a rule. */
.sidebar.is-rail .nav-group + .nav-group {
  margin-top: var(--space-2);
  padding-top: var(--space-2);
  border-top: 1px solid var(--color-border);
}

.nav-link {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  height: 40px;
  padding: 0 var(--space-3);
  border-radius: var(--radius-md);
  color: var(--sidebar-text);
  font-size: var(--text-base);
  font-weight: var(--weight-medium);
  text-decoration: none;
  transition: background-color var(--transition), color var(--transition);
}

.nav-link:hover {
  background: var(--sidebar-item-hover);
  color: var(--color-text);
}

.nav-link.is-active {
  background: var(--sidebar-item-active-bg);
  color: var(--sidebar-item-active-text);
}

/* 3px accent bar on the sidebar's left edge: offset by the nav padding so it touches the edge. */
.nav-link.is-active::before {
  content: '';
  position: absolute;
  top: var(--space-2);
  bottom: var(--space-2);
  left: calc(-1 * var(--space-3));
  width: 3px;
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  background: var(--color-accent);
}

.sidebar.is-rail .nav-link {
  justify-content: center;
  padding: 0;
}

.nav-icon {
  flex: none;
}

/* Japanese labels are longer: ellipsize rather than overflow. */
.nav-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* The footer is not a scroll container, so its dropdowns can open upward without clipping. */
.sidebar-footer {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-3);
  border-top: 1px solid var(--color-border);
}
</style>
