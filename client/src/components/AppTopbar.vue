<template>
  <!-- Phone-width bar only (< 768px): holds the hamburger that opens the sidebar drawer. -->
  <header class="topbar">
    <button
      type="button"
      class="menu-btn"
      :aria-label="t('nav.openMenu')"
      aria-controls="app-sidebar"
      :aria-expanded="isDrawerOpen"
      @click="toggleDrawer($event.currentTarget)"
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
        <path d="M4 6h16" />
        <path d="M4 12h16" />
        <path d="M4 18h16" />
      </svg>
    </button>
    <span class="topbar-brand">{{ t('nav.companyName') }}</span>
  </header>
</template>

<script setup>
import { useI18n } from '../composables/useI18n'
import { useSidebar } from '../composables/useSidebar'

const { t } = useI18n()
const { isDrawerOpen, toggleDrawer } = useSidebar()
</script>

<style scoped>
.topbar {
  display: none;
}

@media (max-width: 767.98px) {
  .topbar {
    position: sticky;
    top: 0;
    z-index: var(--z-topbar);
    display: flex;
    align-items: center;
    gap: var(--space-2);
    height: 56px;
    padding: 0 var(--space-3);
    background: var(--color-surface);
    border-bottom: 1px solid var(--color-border);
  }
}

.menu-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  flex: none;
  background: none;
  border: none;
  border-radius: var(--radius-md);
  color: var(--color-text);
  cursor: pointer;
  transition: background-color var(--transition);
}

.menu-btn:hover {
  background: var(--sidebar-item-hover);
}

.topbar-brand {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--text-md);
  font-weight: var(--weight-semibold);
  color: var(--color-text);
}
</style>
