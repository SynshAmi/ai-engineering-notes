# Architecture

## Technology stack and rationale

| Choice | Why |
|---|---|
| **VitePress** | Markdown-first static site generator. Provides navigation, search, themes, code highlighting and responsive layout out of the box, so we write almost no code. |
| **Default VitePress theme + one stylesheet** | Restyling through CSS variables gives a calm, Notion-like look without forking or rebuilding the theme. |
| **Mermaid** | Text-based diagrams that live inside the Markdown, so diagrams stay versioned and editable with the notes. |
| **Static output on Cloudflare Pages** | No server to run. Every push to `main` is built and deployed automatically. |

Dependencies are `vitepress` and `mermaid`. Anything else must be justified by a real chapter need (see [CODING_PRINCIPLES.md](CODING_PRINCIPLES.md)).

## Content organization

```
notes/
├── index.md                                   # home page
├── chapters/
│   ├── 01-introduction.md
│   ├── 02-understanding-foundation-models.md
│   ├── 03-evaluation-methodology.md
│   ├── 04-evaluate-ai-systems.md
│   ├── 05-prompt-engineering.md
│   ├── 06-rag-and-agents.md
│   ├── 07-finetuning.md
│   ├── 08-dataset-engineering.md
│   ├── 09-inference-optimization.md
│   └── 10-architecture-and-user-feedback.md
└── public/images/chNN/                        # a chapter's images, created when it first needs one
```

- The Markdown files are the source of truth. The site is always rebuilt from them; no content exists only in HTML or Vue.
- File names are fixed. They define the page URLs (for example `/chapters/06-rag-and-agents`), so renaming a file breaks links.
- Files in `notes/public/` are served from the site root: `notes/public/images/ch06/rag-pipeline.svg` is referenced as `/images/ch06/rag-pipeline.svg`.
- Project documentation lives in `docs/` at the repository root, outside `notes/`, so it is never published.

## Chapter list

The 10 chapters are defined once, in a `chapters` array in `.vitepress/config.mts`:

```ts
{ number: 6, title: 'RAG and Agents', slug: '06-rag-and-agents', ready: false }
```

Both the sidebar and the home page chapter list are generated from this array, so a chapter's title and status only ever change in one place. Publishing a chapter means writing its file and setting `ready: true`. Chapters with `ready: false` appear muted in the sidebar and are labelled "Coming soon" on the home page; their stub page carries the same notice.

## Rendering architecture

```
notes/*.md ──► VitePress (markdown-it + Shiki + Vue) ──► static HTML/CSS/JS in .vitepress/dist
```

- `.vitepress/config.mts` sets the site title, `srcDir: 'notes'`, clean URLs, the chapter list, the sidebar, search, sentence-case callout labels, the Mermaid hook, and a raised chunk-size warning limit (Mermaid's lazily loaded chunks are large by design).
- `.vitepress/theme/index.ts` extends the default theme in its `theme-without-fonts` variant (so VitePress's bundled Inter font is never downloaded), imports `style.css`, registers the `Mermaid` component, and places the two sidebar controls into the default layout's `nav-bar-content-before` and `layout-bottom` slots.
- A short inline script in the config's `head` restores the saved sidebar width and collapsed state before the first paint.
- `notes/index.md` renders the home page chapter list from the `chapters` array with a short inline script.
- Code blocks are highlighted at build time by Shiki, so highlighting adds no client-side JavaScript.
- Built-in Markdown containers are used for callouts (`::: tip`, `::: warning`, `::: info`) and collapsible answers (`::: details`).

## Navigation

- **Sidebar:** all 10 chapters in book order, with monospace numbers, unwritten chapters slightly muted, and neutral rounded row highlights for hover and the current chapter. VitePress colours its hover and active states with `--vp-c-brand-*`, so `style.css` points those variables at the text colour and uses its own `--accent` for links and tips. On desktop (960 px and wider) it is anchored to the left edge at every screen width, and:
  - `SidebarToggle.vue` (`side="left"`) hides and reopens it (a button at the start of the navbar, labelled for screen readers, with the content re-centring across the full width while hidden);
  - `SidebarResizer.vue` (`side="left"`) is a drag handle on its right edge (220–420 px, default 272 px), also adjustable with the arrow keys when focused.

  Both states live in the `--vp-sidebar-width` variable and a `sidebar-collapsed` class on `<html>`, and are remembered in `localStorage`. On mobile it collapses into VitePress's menu as before; the controls are hidden there.
- **Outline:** an "On this page" list of each chapter's `##` and `###` headings, shown on wide screens (1280 px and wider). On pages with no such headings (the chapter stubs), the empty outline column is hidden so the text is centred. On pages that have one, it mirrors the sidebar's controls:
  - `SidebarToggle.vue` (`side="right"`) at the end of the navbar hides and reopens it;
  - `SidebarResizer.vue` (`side="right"`), placed in the default layout's `aside-top` slot, is a drag handle on the outline's divider line (180–360 px, default 224 px, stored in `--outline-width`);
  - `OutlineFollow.vue`, in the same slot, scrolls a long outline so the active section stays in view while reading.

  VitePress pins the outline panel at a fixed 224 px; `style.css` makes it sticky so it follows the column's width, and lets the column shrink when the screen is too narrow for the chosen width. The state lives in an `outline-collapsed` class on `<html>` and in `localStorage`.
- **Previous/next links** at the bottom of each chapter, in book order.
- **Home page:** a short introduction and the chapter list with each chapter's status.

## Search

VitePress local search (`search: { provider: 'local' }`). The index is built at build time and searched in the browser, with no external service or API key. It covers headings and body text of all pages and opens with `Ctrl/⌘ + K`.

## Themes

VitePress's built-in appearance switch: it follows the system setting by default and offers a manual toggle in the navbar, remembered per browser. The theme is applied before the page renders, so there is no flash of the wrong theme. All colours are CSS variables in `style.css`, defined once for light and once for dark (see [DESIGN_PRINCIPLES.md](DESIGN_PRINCIPLES.md)).

## Diagrams and visuals

Preference order, simplest first:

1. **Markdown tables** for comparisons and trade-offs.
2. **Mermaid** for flows, pipelines and simple architectures. A fenced code block marked `mermaid` is turned into a small `Mermaid.vue` component, which loads the Mermaid library only on pages that contain a diagram, draws it with Mermaid's `base` theme using the site's own colour variables, and re-renders when the theme changes. The component also keeps the page's paragraph styles from stretching (and clipping) multi-line labels, and gives edge labels a little padding.
3. **Images** (SVG preferred, PNG otherwise) for visuals Mermaid cannot express well. They must be my own drawings, never copied from the book.
4. **Small Vue components** only when an interactive explanation clearly teaches something the options above cannot. Each one lives in `.vitepress/theme/components/` and serves a specific chapter's need.

Math rendering is not installed. When a chapter first needs formulas, enable VitePress's built-in math support (`markdown.math`, which requires the `markdown-it-mathjax3` package) and update this document.

## Build and deployment

```
push to main ──► Cloudflare Pages ──► npm run build ──► .vitepress/dist ──► live site
```

- Scripts: `dev`, `build` and `preview` in `package.json`, each calling the matching `vitepress` command.
- `.nvmrc` pins Node 22 so local and Cloudflare builds match.
- `.gitignore` excludes `node_modules/`, `.vitepress/dist/`, `.vitepress/cache/` and `*.pdf`.
- One branch, `main`. There are no preview branches, CI workflows or deployment scripts. Cloudflare Pages handles everything after a push.
