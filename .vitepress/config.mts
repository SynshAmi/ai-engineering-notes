import { defineConfig } from 'vitepress'

// The single source of truth for chapter order, titles and status.
// Set `ready: true` when a chapter's approved notes are published.
const chapters = [
  { number: 1, title: 'Introduction to Building AI Applications with Foundation Models', slug: '01-introduction', ready: true },
  { number: 2, title: 'Understanding Foundation Models', slug: '02-understanding-foundation-models', ready: false },
  { number: 3, title: 'Evaluation Methodology', slug: '03-evaluation-methodology', ready: false },
  { number: 4, title: 'Evaluate AI Systems', slug: '04-evaluate-ai-systems', ready: false },
  { number: 5, title: 'Prompt Engineering', slug: '05-prompt-engineering', ready: false },
  { number: 6, title: 'RAG and Agents', slug: '06-rag-and-agents', ready: false },
  { number: 7, title: 'Finetuning', slug: '07-finetuning', ready: false },
  { number: 8, title: 'Dataset Engineering', slug: '08-dataset-engineering', ready: false },
  { number: 9, title: 'Inference Optimization', slug: '09-inference-optimization', ready: false },
  { number: 10, title: 'AI Engineering Architecture and User Feedback', slug: '10-architecture-and-user-feedback', ready: false }
]

const pad = (n: number) => String(n).padStart(2, '0')

export default defineConfig({
  srcDir: 'notes',
  lang: 'en',
  title: 'AI Engineering Notes',
  description: 'Personal revision notes on AI Engineering by Chip Huyen',
  cleanUrls: true,

  // Restore the saved sidebar and outline widths and collapsed states before the first paint,
  // so the layout doesn't jump. Limits match SidebarResizer.vue.
  head: [
    [
      'script',
      {},
      `try{var d=document.documentElement,s=localStorage,w=+s.getItem('sidebar-width'),o=+s.getItem('outline-width');` +
        `if(w>=220&&w<=420)d.style.setProperty('--vp-sidebar-width',w+'px');` +
        `if(o>=180&&o<=360)d.style.setProperty('--outline-width',o+'px');` +
        `if(s.getItem('sidebar-collapsed')==='true')d.classList.add('sidebar-collapsed');` +
        `if(s.getItem('outline-collapsed')==='true')d.classList.add('outline-collapsed')}catch(e){}`
    ]
  ],

  // Mermaid's lazily loaded chunks are large by design; they load only on pages with a diagram.
  vite: { build: { chunkSizeWarningLimit: 2000 } },

  markdown: {
    container: { infoLabel: 'Info', tipLabel: 'Tip', warningLabel: 'Warning', dangerLabel: 'Danger', detailsLabel: 'Details' },
    // Turn ```mermaid blocks into the Mermaid component, which loads Mermaid only on pages that use it.
    config(md) {
      const fence = md.renderer.rules.fence!
      md.renderer.rules.fence = (tokens, idx, ...rest) =>
        tokens[idx].info.trim() === 'mermaid'
          ? `<Mermaid code="${encodeURIComponent(tokens[idx].content)}" />`
          : fence(tokens, idx, ...rest)
    }
  },

  themeConfig: {
    chapters,
    sidebar: [
      {
        text: 'Chapters',
        items: chapters.map((c) => ({
          text:
            `<span class="chapter${c.ready ? '' : ' unwritten'}">` +
            `<span class="chapter-number">${pad(c.number)}</span><span>${c.title}</span></span>`,
          link: `/chapters/${c.slug}`
        }))
      }
    ],
    outline: { level: [2, 3], label: 'On this page' },
    docFooter: { prev: 'Previous', next: 'Next' },
    search: { provider: 'local' }
  }
})
