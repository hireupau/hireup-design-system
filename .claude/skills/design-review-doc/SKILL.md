---
name: design-review-doc
description: Build a picture-led review doc of design changes, with a pick dropdown under each, so the user decides what goes into the design system and what stays in the prototype. Use when the user runs /design-review-doc or asks for a review doc.
---

# Design review doc

Builds a Claude Doc with one section per change. Each section has a picture, a plain-language summary and a "Your pick" dropdown, so the reviewer can see what they are deciding. Nothing gets built until the user confirms their picks.

## 1. Gather the changes
- Work out what changed since the last sync or review. Use `git diff`, `npm run tokens -- status`, the prototype pages in `src/prototypes`, and any list the user gives you.
- Give every change an ID and a short title. Number the ones the user has to choose between **M1, M2…** and list them first. Number the rest by area (for example **P1…** for patterns).
- For each change, decide:
  - **Goes into:** `Design system` or `Prototype`
  - **Left:** the recommended option, with "(recommended)" after it
  - **Right:** the alternative
- Write in plain words, with no jargon. Use px values only where they help the reader.

## 2. Make a picture for every change (required)
The user will not review a change that has no picture.
- **Conflicts (M rows):** a side-by-side render. The left panel is labelled "Recommended: …" and the right panel "Alternative: …". Build each one as a small HTML page that uses the real components and tokens. Put both panels on a white card.
- **Everything else:** a screenshot of the place in the prototype where the change shows. Use the page's unique URL (`?panel=`, `?stage=` and so on) and crop to the area that matters.
- **How to make the images:** run `npm run build` and serve the build (`npx vite preview`, or `python3 -m http.server` in `dist`). Then screenshot it with Playwright at 2× scale.
- Call out any change that will look different afterwards (for example, a 1–2px spacing or line-height shift).

## 3. Build the doc
- Load the docs skill or guide first. Read `topic.uploads` to see how images go into a doc.
- Create the doc first, with its title and a `pending` block for each section, then fill it in. Suggested title: "<System name>: changes from the prototype". Read the name from `design-system.config.json`.
- Put the sections on a **Review** tab. In each section:
  1. `## <ID> · <Title>`
  2. **Goes into:** … **Left:** … (recommended). **Right:** …
  3. The image
  4. **Your pick:** a dropdown with the options **Not decided** (the default), **Go with recommendation** and **Go with the alternative**
- If a previous review doc exists, read its picks first. Carry any made picks into the new doc so nothing gets lost.

## 4. Hand over
- Give the user the doc link, the number of changes and how many are conflicts.
- Ask them to say when they have finished picking.

## 5. After they pick
- Read every pick back from the doc.
- List what will go into the design system, what stays in the prototype and anything still "Not decided".
- Confirm that list with the user before building anything.
- Then build the changes, run `npm run typecheck`, and offer `/sync code`.
