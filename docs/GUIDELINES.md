# Content Guidelines

These rules apply to every chapter note and every change to one.

## Content organization

- One file per chapter in `notes/chapters/`, with the fixed names listed in [ARCHITECTURE.md](ARCHITECTURE.md). Never rename these files.
- Images for a chapter go in `notes/public/images/chNN/` (for example `ch06/`), with short descriptive kebab-case names such as `rag-pipeline.svg`.
- A chapter's status is set only by its `ready` flag in the `chapters` array in `.vitepress/config.mts`.

## Chapter stub (before notes exist)

```md
# Chapter 6. RAG and Agents

::: info Coming soon
Notes for this chapter haven't been written yet.
:::
```

Stubs contain the book's chapter title and nothing else: no summary or book content.

## Chapter-note structure

One `#` heading in the form `Chapter N. <Book title>` (as in the stub), followed by whichever of these `##` sections the chapter needs, in this order:

| Section | Purpose |
|---|---|
| `## Overview` | 2–4 sentences: what the chapter is about and why it matters. |
| `## <Concept sections>` | One `##` section per major idea, named after the idea itself (for example `## Retrieval-augmented generation`). Use `###` for sub-ideas. Never go deeper than `###`. |
| `## Engineering insights` | Trade-offs, practical lessons and decisions an engineer would face. |
| `## Key takeaways` | 3–7 bullets worth remembering a year from now. |
| `## Interview questions` | Questions with answers hidden in `::: details` blocks. |

Not every chapter needs every section. Keep the order so that chapters feel consistent.

Interview question format:

```md
::: details What problem does RAG solve?
The answer, in two or three sentences.
:::
```

## Writing for revision

- **Brief.** A note should be quicker to reread than the chapter by a wide margin. Cut anything that is not worth revising.
- **My understanding, not the book's text.** Explain ideas in plain words; don't paraphrase the book page by page.
- **Lead with the point.** Start each section with the idea itself, then the detail.
- **Prefer structure over prose** where it helps: short paragraphs, bullets for lists of items, tables for comparisons.
- **Define terms once,** in **bold** at the point they're introduced, and use them consistently after that.
- **Concrete over abstract.** One good example beats a paragraph of description.
- **Callouts sparingly:** `::: tip` for a practical insight, `::: warning` for a common mistake or misconception. At most a few per chapter.
- **Material from outside the book** goes in an `::: info Added context` callout (neutral grey), so it is never mistaken for the book's content. Approved notes mark it as a blockquote starting with `> **Added context:**`; convert each one to the callout, keeping the text after the label unchanged:

  ```md
  ::: info Added context
  The added explanation.
  :::
  ```
- **Interview questions** written as `Q:` / `A:` pairs are converted to the `::: details` format below, with the question as the summary.
- **Code** only when it clarifies a concept (a prompt template, a short pseudocode loop), always with a language tag.

## Visual explanations

- Add a visual only when it explains something faster than text: a pipeline, a flow, a comparison, an architecture.
- Use the simplest form that works, in this order: table, then Mermaid diagram, then image, then interactive component (see [ARCHITECTURE.md](ARCHITECTURE.md)).
- Every diagram gets a one-line caption or a lead-in sentence saying what it shows.
- Keep diagrams small: about 10 nodes or fewer. Split larger ones.
- Prefer top-down flowcharts (`flowchart TD`). Left-to-right chains of more than about three nodes shrink to an unreadable size on phones.
- Never copy figures, tables or screenshots from the book. Redraw ideas in my own form.
- Check every visual in both light and dark themes.

## Accuracy

- The approved notes are the content. Claude Code adds them faithfully and does not add facts, examples or explanations of its own.
- Formatting may be adjusted to fit these guidelines (headings, tables, callouts), but the meaning, wording of key claims and technical details stay as approved.
- If something in the approved notes looks wrong, unclear or inconsistent with another chapter, point it out and ask. Don't silently fix it.
- Keep quotes from the book short, rare and attributed. Never include long passages.
- Use terminology consistently across chapters.

## Adding or updating a chapter

1. Change only that chapter's file, its image folder, and its `ready` flag in `.vitepress/config.mts`.
2. On first publication, replace the stub entirely and set `ready: true`.
3. When revising approved notes, apply exactly the requested changes and leave all other approved content as it is.
4. Never edit other chapters, the theme, the config (apart from the `ready` flag) or the docs as part of a chapter update. If a chapter seems to need something new (for example math support or a component), propose it first and handle it as a separate change.
5. Validate:
   - `npm run build` succeeds without errors or new warnings.
   - The page renders correctly in `npm run dev`: headings, tables, code, callouts, diagrams and images, in light and dark themes, at a mobile width.
   - The sidebar, home page status, outline and previous/next links are correct.
   - Search finds terms from the new notes.
6. Commit with `Add chapter NN notes` or `Update chapter NN notes: <what changed>`.
