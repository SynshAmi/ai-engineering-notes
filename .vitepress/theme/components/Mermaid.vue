<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import { useData } from 'vitepress'

const props = defineProps<{ code: string }>()
const { isDark } = useData()
const svg = ref('')
const id = `mermaid-${Math.random().toString(36).slice(2)}`

async function render() {
  await nextTick() // let the theme class switch before reading colours
  const { default: mermaid } = await import('mermaid')
  const css = getComputedStyle(document.documentElement)
  const v = (name: string) => css.getPropertyValue(name).trim()

  mermaid.initialize({
    startOnLoad: false,
    theme: 'base',
    fontFamily: getComputedStyle(document.body).fontFamily,
    themeVariables: {
      darkMode: isDark.value,
      background: v('--vp-c-bg'),
      primaryColor: v('--vp-c-bg-soft'),
      primaryTextColor: v('--vp-c-text-1'),
      primaryBorderColor: v('--vp-c-border'),
      lineColor: v('--vp-c-text-3'),
      edgeLabelBackground: v('--vp-c-bg-soft'),
      fontSize: '14px'
    }
  })
  svg.value = (await mermaid.render(id, decodeURIComponent(props.code))).svg
}

onMounted(render)
watch(isDark, render)
</script>

<template>
  <div class="mermaid" v-html="svg" />
</template>

<style scoped>
.mermaid {
  display: flex;
  justify-content: center;
  margin: 24px 0;
}

.mermaid :deep(svg) {
  max-width: 100%;
  height: auto;
}

/* Labels are measured at Mermaid's own line height; stop the page's paragraph styles from stretching them */
.mermaid :deep(p) {
  line-height: inherit;
}

/* Give edge labels breathing room. Mermaid sizes the label box to the bare text, so the
   padding is drawn outside that box (negative margins keep the text centred on the line). */
.mermaid :deep(.edgeLabel foreignObject) {
  overflow: visible;
}

.mermaid :deep(.labelBkg .edgeLabel) {
  display: inline-block;
  margin: -3px -8px;
  padding: 3px 8px;
  border-radius: 6px;
}
</style>
