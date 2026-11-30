# CLAUDE.md

A personal VitePress knowledge base of revision notes for *AI Engineering* by Chip Huyen. The notes are written and approved by the owner in Claude Chat; Claude Code adds them to the site and maintains it.

## Read before working

- [docs/GUIDELINES.md](docs/GUIDELINES.md): chapter structure, writing rules, and how to add or update a chapter.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): stack, file layout, chapter list, diagrams, build and deployment.
- [docs/CODING_PRINCIPLES.md](docs/CODING_PRINCIPLES.md) and [docs/DESIGN_PRINCIPLES.md](docs/DESIGN_PRINCIPLES.md).

## Essentials

- Site content lives in `notes/`; project docs in `docs/` are never published.
- Chapters are defined once in the `chapters` array in `.vitepress/config.mts`; set `ready: true` when a chapter's notes are published.
- Keep code minimal and use VitePress's built-in features. Add no dependency, component or config without a present need.
- Never copy the book PDF, its text or its figures into the repository.
- Work only on `main`. Commit or push only when asked.
- On Windows, run npm scripts from `C:\...` (uppercase drive letter); a lowercase `c:\` working directory breaks `vitepress build`.

## Chapter updates

- Add the approved notes faithfully. Don't add your own content, and ask about anything that looks wrong rather than fixing it silently.
- Touch only that chapter's file, its `notes/public/images/chNN/` folder and its `ready` flag. Preserve all other approved content.
- Don't redesign, refactor or restyle anything else as part of a chapter update.
- Validate with `npm run build` and check the page in `npm run dev` (both themes, mobile width) before reporting done.
