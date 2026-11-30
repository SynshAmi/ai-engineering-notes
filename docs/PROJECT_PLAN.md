# Project Plan

## Aim

Build a personal knowledge base of revision notes for *AI Engineering* by Chip Huyen. It should be pleasant to read, quick to revise from, and simple to extend one chapter at a time.

## Objectives

1. Keep approved notes for every chapter in Markdown, one file per chapter.
2. Present them on a minimalist, Notion-inspired website with excellent typography.
3. Make the notes easy to navigate and search.
4. Support tables, code, callouts, diagrams and collapsible revision answers.
5. Keep adding a chapter a focused, repeatable change that does not touch the rest of the site.
6. Deploy automatically from `main` to Cloudflare Pages.

## Initial scope (base website)

- VitePress site with the default theme and light custom styling.
- Home page: a short introduction and the list of all 10 chapters with their status.
- Sidebar listing all 10 chapters with their book titles; unwritten chapters appear muted.
- A stub page for each chapter containing only its title and a "Coming soon" notice, with no book content.
- Light and dark themes, following the system setting with a manual toggle.
- Built-in local search.
- Previous/next chapter links and an "On this page" outline.
- Mermaid diagrams and image support.
- Responsive layout for desktop, tablet and mobile.

## Excluded

These are deliberately out of scope. Add one only when a real need appears, and update this document when you do.

- Backend services, databases, user accounts, comments or analytics.
- A CMS or any editing interface; notes are edited as Markdown.
- Math rendering (added when a chapter first needs a formula).
- Interactive components written in advance.
- Flashcards, spaced-repetition tracking or saved progress.
- Tags, a blog, multiple languages, or a custom search engine.
- Extra Git branches, GitHub Actions or custom deployment scripts.
- Any copy of the book PDF, its pages, or its figures.

## Milestones

| # | Milestone | Outcome |
|---|---|---|
| 0 | Documentation | README, CLAUDE.md and the five docs written, reviewed and approved. Git repository initialized on `main`. |
| 1 | Base site | VitePress set up; chapter list, sidebar, chapter stubs, home page and search working. |
| 2 | Design | Custom styling for typography, colours and both themes; checked on desktop and mobile widths. |
| 3 | Content features | Mermaid diagrams, images, tables, code and callouts checked on a temporary test page that is deleted before committing. |
| 4 | Release | Clean `npm run build`; handed over for the GitHub push and Cloudflare Pages setup (done by me). |
| 5 | Chapters (ongoing) | Approved notes added one chapter at a time, following [GUIDELINES.md](GUIDELINES.md). |

## Definition of done for the base website

- `npm install` and `npm run build` complete without errors or warnings.
- All 10 chapters appear in the sidebar and on the home page with the correct book titles; unwritten chapters are muted in the sidebar and marked "Coming soon" on the home page and on their own page.
- Every chapter link resolves; no stub contains summaries or book content.
- Search returns results and the light/dark toggle works, with no flash of the wrong theme on load.
- A Mermaid diagram renders correctly in both themes, and pages without diagrams do not load Mermaid.
- Layout is comfortable at 375 px, 768 px and 1280 px widths; wide tables and code blocks scroll instead of breaking the layout.
- Only `notes/` is published; `docs/`, `README.md` and `CLAUDE.md` are not reachable on the site.
- No PDF or book material exists anywhere in the repository.
- The dependencies are `vitepress` and `mermaid` only.
- The documentation matches what was actually built.
