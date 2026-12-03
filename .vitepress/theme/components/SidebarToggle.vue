<script setup lang="ts">
import { onMounted, ref } from 'vue'

// side="left" hides the chapter sidebar; side="right" hides the "On this page" outline.
// The saved state is applied to <html> before the first paint by the script in config.mts.
const props = defineProps<{ side: 'left' | 'right' }>()
const name = props.side === 'left' ? 'sidebar' : 'outline'
const stateClass = `${name}-collapsed`
const collapsed = ref(false)

onMounted(() => {
  collapsed.value = document.documentElement.classList.contains(stateClass)
})

function toggle() {
  collapsed.value = !collapsed.value
  document.documentElement.classList.toggle(stateClass, collapsed.value)
  localStorage.setItem(stateClass, String(collapsed.value))
}
</script>

<template>
  <button
    type="button"
    class="sidebar-toggle"
    :class="side"
    :aria-label="`${collapsed ? 'Show' : 'Hide'} ${name}`"
    :title="`${collapsed ? 'Show' : 'Hide'} ${name}`"
    :aria-expanded="!collapsed"
    :aria-controls="side === 'left' ? 'VPSidebarNav' : undefined"
    @click="toggle"
  >
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path :d="side === 'left' ? 'M9 3v18' : 'M15 3v18'" />
    </svg>
  </button>
</template>

<!-- Not scoped: visibility depends on the page (:has) -->
<style>
.sidebar-toggle {
  display: none;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  color: var(--vp-c-text-2);
  transition: color 150ms var(--ease), background-color 150ms var(--ease);
}

.sidebar-toggle:hover {
  color: var(--vp-c-text-1);
  background-color: var(--row-hover);
}

@media (min-width: 960px) {
  .sidebar-toggle.left {
    display: flex;
    margin-left: 16px;
  }
}

/* The outline only exists on wide screens, and only on pages with headings */
@media (min-width: 1280px) {
  :root:has(.VPDocAsideOutline.has-outline) .sidebar-toggle.right {
    display: flex;
    margin-left: 8px;
  }
}
</style>
