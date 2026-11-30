# Design Principles

The site should feel like a well-kept Notion page: calm, quiet and focused on the text. Every design decision serves one goal: comfortable, focused revision.

## Character

- **Minimal:** content first; the interface recedes.
- **Professional:** consistent spacing, alignment and type; nothing that looks improvised.
- **Calm:** neutral colours, soft contrast in surfaces, no loud accents or heavy decoration.

We get this by restyling VitePress's default theme through CSS variables in `.vitepress/theme/style.css`, not by building new layouts.

## Typography

- **System font stack** for text (as Notion uses), with no web-font downloads. A monospace system stack for code.
- Body text around 16 px with a line height of about 1.7. Lines stay around 65–75 characters long (VitePress's content width).
- Clear but restrained heading scale: `#` for the chapter title, `##` for sections, `###` for sub-ideas. Headings use weight and spacing for hierarchy rather than large size jumps or colour.
- Text colour is a soft near-black in light mode and a soft off-white in dark mode, never pure black or white.

## Spacing and hierarchy

- Generous vertical space between sections, tighter space within them, so the structure is visible at a glance.
- One consistent spacing rhythm for paragraphs, lists, tables, code blocks and callouts.
- Hierarchy comes from headings, whitespace and the sidebar. Avoid extra rules, boxes or badges.
- The "Coming soon" status is a small, muted label, never a bright badge.

## Colour and themes

- Light theme: white background, warm-grey text, subtle grey surfaces for code, tables and callouts.
- Dark theme: dark grey (not black) background, with the same restrained palette adapted for contrast.
- A single muted accent colour for links and the active sidebar item only.
- Callouts use soft tinted backgrounds rather than heavy borders.
- Text and interactive elements meet WCAG AA contrast in both themes.
- Every colour is a CSS variable defined for both themes, so nothing is styled for one theme only.

## Content elements

- **Tables:** light horizontal dividers, a slightly emphasized header, compact padding; scroll horizontally on narrow screens.
- **Code blocks:** subtle background, small rounded corners, a theme-appropriate Shiki colour scheme.
- **Diagrams and images:** centred, never wider than the text column, readable in both themes, with a brief caption or lead-in sentence.
- **Revision answers:** collapsed `details` blocks that look quiet until opened.

## Responsive layout

- **Desktop:** sidebar, content and "On this page" outline in three columns.
- **Tablet:** the outline hides and content keeps a comfortable width.
- **Mobile:** single column, sidebar in a menu, comfortable tap targets, no horizontal page scrolling (only tables and code scroll).
- Check every layout change at about 375 px, 768 px and 1280 px widths.

## Interactions

- Keep the interactions VitePress provides: theme toggle, search, collapsible sidebar, outline, previous/next links and `details` blocks.
- Add an interaction only when it helps understanding (for example a step-through of a process), never for decoration.
- Motion is minimal: short, subtle transitions on hover and expand only. No animated entrances, parallax or auto-playing effects.

## Avoid

- Hero banners, marketing sections, feature grids or decorative imagery on the home page.
- Icons, emoji, gradients, shadows or badges used as decoration.
- Multiple accent colours, coloured headings, or heavy borders.
- Extra navbar items, social links, footers with clutter, or pop-ups.
- Any visual element that doesn't help someone read or revise the notes.
