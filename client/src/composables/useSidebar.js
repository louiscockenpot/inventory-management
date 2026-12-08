import { ref, watch } from 'vue'

// Shared sidebar state (module-level singleton, same pattern as useFilters).
//
// Three layouts, driven by viewport width (must match the CSS media queries in App.vue):
//   >= 1024px        full sidebar (248px), always visible
//   768px - 1023px   icon rail (72px), labels hidden visually but kept for screen readers
//   < 768px          off-canvas drawer opened from the hamburger in AppTopbar
const mqMobile = window.matchMedia('(max-width: 767.98px)')
const mqRail = window.matchMedia('(min-width: 768px) and (max-width: 1023.98px)')

const isMobile = ref(mqMobile.matches)
const isRail = ref(mqRail.matches)
// Only meaningful while isMobile is true: on rail and desktop the sidebar is never a drawer.
const isDrawerOpen = ref(false)

// Element that had focus when the drawer opened (the hamburger), so focus can go back to it on close.
let returnFocusEl = null

// The listeners live for the whole page lifetime (singleton), so they are never removed.
mqMobile.addEventListener('change', (e) => {
  isMobile.value = e.matches
  // Leaving mobile width (rotation, window resize) must not leave a stale open drawer
  // or a locked page scroll behind.
  if (!e.matches) {
    isDrawerOpen.value = false
    returnFocusEl = null
  }
})
mqRail.addEventListener('change', (e) => {
  isRail.value = e.matches
})

// While the drawer is open the page behind it must not scroll.
watch(isDrawerOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})

// trigger: the element to refocus on close. Passed explicitly because Safari does not
// focus buttons on click, so document.activeElement would be <body> there.
const openDrawer = (trigger = document.activeElement) => {
  if (!isMobile.value) return
  returnFocusEl = trigger
  isDrawerOpen.value = true
}

const closeDrawer = () => {
  if (!isDrawerOpen.value) return
  isDrawerOpen.value = false
  // Focus goes back to the hamburger; skip if it is gone from the DOM.
  if (returnFocusEl && returnFocusEl.isConnected) returnFocusEl.focus()
  returnFocusEl = null
}

const toggleDrawer = (trigger) => {
  if (isDrawerOpen.value) closeDrawer()
  else openDrawer(trigger)
}

export function useSidebar() {
  return {
    isDrawerOpen,
    openDrawer,
    closeDrawer,
    toggleDrawer,
    isRail,
    isMobile
  }
}
