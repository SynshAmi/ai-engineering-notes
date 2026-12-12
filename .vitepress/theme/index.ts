import { h } from 'vue'
import DefaultTheme from 'vitepress/theme-without-fonts'
import type { Theme } from 'vitepress'
import Mermaid from './components/Mermaid.vue'
import OutlineFollow from './components/OutlineFollow.vue'
import SidebarResizer from './components/SidebarResizer.vue'
import SidebarToggle from './components/SidebarToggle.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      'nav-bar-content-before': () => h(SidebarToggle, { side: 'left' }),
      'nav-bar-content-after': () => h(SidebarToggle, { side: 'right' }),
      'layout-bottom': () => h(SidebarResizer, { side: 'left' }),
      'aside-top': () => [h(SidebarResizer, { side: 'right' }), h(OutlineFollow)]
    }),
  enhanceApp({ app }) {
    app.component('Mermaid', Mermaid)
  }
} satisfies Theme
