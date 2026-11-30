<script setup lang="ts">
import { onMounted, ref } from 'vue'

const MIN = 220
const MAX = 420
const STEP = 16
const width = ref(0)

const root = () => document.documentElement

onMounted(() => {
  width.value = parseInt(getComputedStyle(root()).getPropertyValue('--vp-sidebar-width'))
})

function resize(w: number) {
  width.value = Math.round(Math.min(MAX, Math.max(MIN, w)))
  root().style.setProperty('--vp-sidebar-width', `${width.value}px`)
}

function save() {
  localStorage.setItem('sidebar-width', String(width.value))
}

// The sidebar starts at the left edge, so the pointer's x position is the new width.
function start(e: PointerEvent) {
  const handle = e.currentTarget as HTMLElement
  const move = (ev: PointerEvent) => resize(ev.clientX)
  e.preventDefault()
  handle.setPointerCapture(e.pointerId)
  root().classList.add('sidebar-resizing')
  handle.addEventListener('pointermove', move)
  handle.addEventListener('lostpointercapture', () => {
    handle.removeEventListener('pointermove', move)
    root().classList.remove('sidebar-resizing')
    save()
  }, { once: true })
}

function key(e: KeyboardEvent) {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
  e.preventDefault()
  resize(width.value + (e.key === 'ArrowRight' ? STEP : -STEP))
  save()
}
</script>

<template>
  <div
    class="sidebar-resizer"
    role="separator"
    aria-orientation="vertical"
    aria-label="Resize sidebar"
    aria-controls="VPSidebarNav"
    :aria-valuemin="MIN"
    :aria-valuemax="MAX"
    :aria-valuenow="width"
    tabindex="0"
    @pointerdown="start"
    @keydown="key"
  />
</template>

<!-- Not scoped: the handle reacts to state classes on <html> -->
<style>
.sidebar-resizer {
  display: none;
}

@media (min-width: 960px) {
  .sidebar-resizer {
    display: block;
    position: fixed;
    top: 0;
    bottom: 0;
    left: calc(var(--vp-sidebar-width) - 4px);
    z-index: var(--vp-z-index-layout-top);
    width: 8px;
    cursor: col-resize;
    touch-action: none;
    outline: none;
  }

  .sidebar-resizer::after {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 3px;
    width: 2px;
    background-color: transparent;
    transition: background-color 150ms var(--ease);
    content: '';
  }

  .sidebar-resizer:hover::after {
    background-color: var(--vp-c-border);
  }

  .sidebar-resizer:focus-visible::after,
  .sidebar-resizing .sidebar-resizer::after {
    background-color: var(--vp-c-text-3);
  }

  .sidebar-collapsed .sidebar-resizer {
    display: none;
  }
}
</style>
