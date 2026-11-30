<script setup lang="ts">
import { onMounted, ref } from 'vue'

// The saved state is applied to <html> before the first paint by the script in config.mts.
const collapsed = ref(false)

onMounted(() => {
  collapsed.value = document.documentElement.classList.contains('sidebar-collapsed')
})

function toggle() {
  collapsed.value = !collapsed.value
  document.documentElement.classList.toggle('sidebar-collapsed', collapsed.value)
  localStorage.setItem('sidebar-collapsed', String(collapsed.value))
}
</script>

<template>
  <button
    type="button"
    class="sidebar-toggle"
    :aria-label="collapsed ? 'Show sidebar' : 'Hide sidebar'"
    :title="collapsed ? 'Show sidebar' : 'Hide sidebar'"
    :aria-expanded="!collapsed"
    aria-controls="VPSidebarNav"
    @click="toggle"
  >
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M9 3v18" />
    </svg>
  </button>
</template>

<style scoped>
.sidebar-toggle {
  display: none;
}

@media (min-width: 960px) {
  .sidebar-toggle {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-left: 16px;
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
}
</style>
