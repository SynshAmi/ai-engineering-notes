<script setup lang="ts">
import { onMounted, ref } from 'vue'

// side="left" resizes the chapter sidebar from its right edge;
// side="right" resizes the "On this page" outline from its left edge.
// Limits must match the restore script in config.mts.
const props = defineProps<{ side: 'left' | 'right' }>()
const config = {
  left: { name: 'sidebar', variable: '--vp-sidebar-width', min: 220, max: 420 },
  right: { name: 'outline', variable: '--outline-width', min: 180, max: 360 }
}[props.side]
const direction = props.side === 'left' ? 1 : -1
const STEP = 16
const width = ref(0)

const root = () => document.documentElement

onMounted(() => {
  width.value = parseInt(getComputedStyle(root()).getPropertyValue(config.variable))
})

function resize(w: number) {
  width.value = Math.round(Math.min(config.max, Math.max(config.min, w)))
  root().style.setProperty(config.variable, `${width.value}px`)
}

function save() {
  localStorage.setItem(`${config.name}-width`, String(width.value))
}

function start(e: PointerEvent) {
  const handle = e.currentTarget as HTMLElement
  const startX = e.clientX
  const startWidth = width.value
  const move = (ev: PointerEvent) => resize(startWidth + direction * (ev.clientX - startX))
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
  resize(width.value + direction * (e.key === 'ArrowRight' ? STEP : -STEP))
  save()
}
</script>

<template>
  <div
    class="sidebar-resizer"
    :class="side"
    role="separator"
    aria-orientation="vertical"
    :aria-label="`Resize ${config.name}`"
    :aria-controls="side === 'left' ? 'VPSidebarNav' : undefined"
    :aria-valuemin="config.min"
    :aria-valuemax="config.max"
    :aria-valuenow="width"
    tabindex="0"
    @pointerdown="start"
    @keydown="key"
  />
</template>

<!-- Not scoped: the handles react to state classes on <html> -->
<style>
.sidebar-resizer {
  display: none;
  position: fixed;
  bottom: 0;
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

@media (min-width: 960px) {
  .sidebar-resizer.left {
    display: block;
    top: 0;
    left: calc(var(--vp-sidebar-width) - 4px);
  }

  .sidebar-collapsed .sidebar-resizer.left {
    display: none;
  }
}

/* Sits in the outline column; with no left offset it lines up with the outline's divider line */
@media (min-width: 1280px) {
  .sidebar-resizer.right {
    display: block;
    top: var(--vp-nav-height);
    margin-left: -4px;
  }
}
</style>
