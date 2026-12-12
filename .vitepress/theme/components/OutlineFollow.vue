<script lang="ts">
import { defineComponent, onMounted, onUnmounted } from 'vue'

// Keeps the active entry of a long "On this page" outline in view while reading.
// VitePress marks that entry with an `active` class but never scrolls the list to it.
const TOP = 112 // navbar plus a little room
const BOTTOM = 64 // the panel's bottom fade plus a little room

export default defineComponent({
  setup() {
    let observer: MutationObserver | undefined

    onMounted(() => {
      const panel = document.querySelector<HTMLElement>('.VPDoc .aside-container')!

      observer = new MutationObserver(() => {
        const link = panel.querySelector('.outline-link.active')
        if (!link) {
          panel.scrollTop = 0 // back at the top of the page
          return
        }
        const { top, bottom } = link.getBoundingClientRect()
        if (top < TOP || bottom > panel.clientHeight - BOTTOM) {
          panel.scrollTop += top - panel.clientHeight / 2
        }
      })
      observer.observe(panel, { subtree: true, attributeFilter: ['class'] })
    })
    onUnmounted(() => observer?.disconnect())

    return () => null
  }
})
</script>

<style>
@media (prefers-reduced-motion: no-preference) {
  .VPDoc .aside-container {
    scroll-behavior: smooth;
  }
}
</style>
