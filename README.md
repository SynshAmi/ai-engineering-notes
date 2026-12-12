# AI Engineering Notes

A personal, chapter-wise knowledge base for studying *AI Engineering* by Chip Huyen.

These are revision notes, not a summary or reproduction of the book. Each chapter page holds my own understanding of the material: key concepts, engineering insights, trade-offs, takeaways and revision questions. The notes are written after reading a chapter, refined with Claude Chat, approved by me, and then added to the site by Claude Code.

## Goals

- A calm, polished reading experience for revising the notes on desktop and mobile.
- One Markdown file per chapter as the source of truth.
- A reliable, low-effort workflow for adding and updating chapters.
- A small codebase that stays easy to maintain as the notes grow.

## Technology stack

| Part | Choice |
|---|---|
| Site generator | [VitePress](https://vitepress.dev) (default theme with light custom styling) |
| Content | Markdown files in `notes/` |
| Search | VitePress built-in local search |
| Diagrams | Mermaid (loaded only on pages that use it) and SVG/PNG images |
| Hosting | Cloudflare Pages, deployed automatically on every push to `main` |

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the reasoning behind these choices.

## Project structure

```
ai-engineering-notes/
├── README.md
├── CLAUDE.md                 # short brief for Claude Code sessions
├── package.json
├── .gitignore
├── .nvmrc                    # Node version used by Cloudflare Pages
├── docs/                     # project documentation (not published)
│   ├── PROJECT_PLAN.md
│   ├── ARCHITECTURE.md
│   ├── GUIDELINES.md
│   ├── CODING_PRINCIPLES.md
│   └── DESIGN_PRINCIPLES.md
├── .vitepress/
│   ├── config.mts            # site config, chapter list, sidebar, search
│   └── theme/
│       ├── index.ts          # extends the default theme
│       ├── style.css         # custom styling
│       └── components/       # Mermaid.vue, SidebarToggle.vue, SidebarResizer.vue, OutlineFollow.vue
└── notes/                    # published site content
    ├── index.md              # home page with the chapter list
    ├── chapters/             # one file per chapter (01 to 10)
    └── public/images/        # images, one folder per chapter (chNN), created when first needed
```

Only `notes/` is published. `docs/`, `README.md` and `CLAUDE.md` are never part of the site.

The book PDF is kept **outside** this repository and must never be copied into it.

## Local setup

Requirements: Node.js 22 (see `.nvmrc`) and npm.

```bash
npm install
```

## Development

```bash
npm run dev       # start a local dev server at http://localhost:5173
npm run build     # build the static site into .vitepress/dist
npm run preview   # serve the built site locally to check it
```

Run `npm run build` before every push: a failing build means a failed deployment.

On Windows, run these commands from a path with an uppercase drive letter (`C:\...`). If the terminal's working directory starts with a lowercase `c:\` (as VS Code sometimes opens it), `vitepress build` fails with `Cannot read properties of undefined (reading 'imports')`. Cloudflare builds on Linux and is not affected.

## Chapter-update workflow

1. Read the chapter.
2. Discuss it with Claude Chat and finalize the revision notes.
3. Review and approve the notes.
4. Give the approved notes to Claude Code, which:
   - writes them into the chapter's file in `notes/chapters/`,
   - adds any diagrams or images to `notes/public/images/chNN/`,
   - marks the chapter as ready in the chapter list in `.vitepress/config.mts`,
   - checks the page with `npm run dev` and confirms `npm run build` succeeds.
5. Review the page locally, then commit and push.

The full rules are in [docs/GUIDELINES.md](docs/GUIDELINES.md).

## Git

All work happens directly on the single branch `main`.

```bash
git status                                  # see what changed
git add .                                   # stage the changes
git commit -m "Add chapter 06 notes"        # commit with a short message
git push                                    # push to GitHub and trigger a deployment
```

Commit messages follow this pattern:

- `Add chapter NN notes` when a chapter's notes are published for the first time
- `Update chapter NN notes: <what changed>` when approved notes are revised
- A short plain description for anything else, for example `Fix table overflow on mobile`

## Deployment

The site is hosted on Cloudflare Pages, connected to the GitHub repository.

One-time setup in the Cloudflare dashboard (Workers & Pages → Create → Pages → Connect to Git):

| Setting | Value |
|---|---|
| Production branch | `main` |
| Framework preset | VitePress |
| Build command | `npm run build` |
| Build output directory | `.vitepress/dist` |

Cloudflare Pages reads the Node version from `.nvmrc`. After this setup, every push to `main` builds and deploys the site automatically. There are no other branches, workflows or deployment scripts.
