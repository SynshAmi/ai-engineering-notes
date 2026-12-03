# Design Principles

The site should feel like a well-kept Notion page: calm, quiet and focused on the text. Every design decision serves one goal: comfortable, focused revision.

## Character

- **Minimal:** content first; the interface recedes.
- **Professional:** consistent spacing, alignment and type; nothing that looks improvised.
- **Calm:** neutral colours, soft contrast in surfaces, no loud accents or heavy decoration.

We get this by restyling VitePress's default theme through CSS variables in `.vitepress/theme/style.css`, not by building new layouts.

**Signature detail:** chapter numbers are set in small, muted monospace (`01`–`10`) in the sidebar, on the home page and in the previous/next links. It is the one recurring detail; don't add others.

## Typography

- **System font stack** for text (as Notion uses), with no web-font downloads. A monospace system stack for code.
- Body text around 16 px with a line height of about 1.7. Lines stay around 65–75 characters long (VitePress's content width).
- Clear but restrained heading scale: `#` 30 px, `##` 22 px, `###` 18 px, all at weight 600 (never heavier). Headings use spacing for hierarchy rather than large size jumps, rules or colour.
- Sentence case for every label, including callout titles (`Tip`, `Warning`). No uppercase, letter-spaced labels.
- Text colour is a soft near-black in light mode and a soft off-white in dark mode, never pure black or white.

## Spacing and hierarchy

- Generous vertical space between sections, tighter space within them, so the structure is visible at a glance.
- One consistent spacing rhythm for paragraphs, lists, tables, code blocks and callouts.
- Hierarchy comes from headings, whitespace and the sidebar. Avoid extra rules, boxes or badges.
- Unwritten chapters are muted in the sidebar. "Coming soon" appears only as small, muted text on the home page and as the notice on the stub page, never as a badge.
- Spacing values sit on a 4 px grid.

## Colour and themes

- One warm-neutral ramp ("paper and ink") with three text roles: primary, secondary and muted.
- Light theme: white page, a faintly warm sidebar (`#f8f7f4`), high-contrast warm near-black text (`#1d1c1a`), subtle warm-grey surfaces for code and callouts.
- Dark theme: warm dark grey page (`#1b1a19`, not black), a slightly darker sidebar (`#161514`), and bright off-white text (`#f3f1ed`).
- Interface states are neutral, in the style of ChatGPT: hover is a faint rounded row (black or white at 4–5%), and the current chapter a slightly stronger one (7–9%), with full-contrast text. No colour is used for hover or selection.
- A single muted ink-blue accent (`#2e5d8a` light, `#8db5dc` dark) is reserved for links inside the notes and tip callouts.
- Callouts use soft tinted backgrounds rather than heavy borders.
- Text and interactive elements meet WCAG AA contrast in both themes.
- Every colour is a CSS variable defined for both themes, so nothing is styled for one theme only.

## Content elements

- **Tables:** light horizontal dividers, a slightly emphasized header, compact padding; scroll horizontally on narrow screens.
- **Code blocks:** subtle background, small rounded corners, a theme-appropriate Shiki colour scheme.
- **Diagrams and images:** centred, never wider than the text column, readable in both themes, with a brief caption or lead-in sentence.
- **Revision answers:** collapsed `details` blocks that look quiet until opened.

## Responsive layout

- **Desktop:** sidebar, content and "On this page" outline in three columns. The sidebar sits flush with the left edge with 20 px inner padding, aligned with the site title; wrapped chapter titles hang under the first line of the title, not under the number.
- **Tablet:** the outline hides and content keeps a comfortable width.
- **Mobile:** single column, sidebar in a menu, comfortable tap targets, no horizontal page scrolling (only tables and code scroll).
- Check every layout change at about 375 px, 768 px and 1280 px widths.

## Interactions

- Keep the interactions VitePress provides: theme toggle, search, collapsible sidebar, outline, previous/next links and `details` blocks.
- On desktop the sidebar can be hidden with a quiet icon button and resized by dragging its right edge. The "On this page" outline works the same way from the right: an icon button at the end of the navbar, and a drag handle on its divider line. The edges show only a thin neutral line on hover, focus or drag. All choices are remembered.
- Add an interaction only when it helps understanding (for example a step-through of a process), never for decoration.
- Motion is minimal: 150 ms colour or background transitions on hover, with one easing curve. No animated entrances, scaling, parallax or auto-playing effects.

## Avoid

- Hero banners, marketing sections, feature grids or decorative imagery on the home page.
- Icons, emoji, gradients, shadows or badges used as decoration.
- Multiple accent colours, coloured headings, or heavy borders.
- Extra navbar items, social links, footers with clutter, or pop-ups.
- Any visual element that doesn't help someone read or revise the notes.

## References

Several of these rules (one neutral ramp with three text roles, one rarely used accent, weights of 600 or less, sentence-case labels, a 4 px grid, colour-only transitions, one signature detail) are adapted from [unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky (CC BY 4.0). Notion's reading pages are the reference for overall tone.
