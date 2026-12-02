# Start here: Hireup Design System

This folder holds the Hireup design system (components, tokens and styles) and the clickable Worker and Client prototypes. It is linked to a Figma file and a claude.ai design system, and Claude keeps all three in step.

It is already set up. **Never run `/setup`.** That starts a brand-new system and creates a second Figma file.

## Getting set up

### Step 1: Get the folder
Get the `hireup-design-system` folder from the team, either by cloning it from GitHub or by unzipping the latest zip. Put it somewhere permanent, such as `~/Projects`.

### Step 2: Install the tools
Install [Node.js](https://nodejs.org) (version 20 or later) and [Claude Code](https://claude.com/claude-code), if you don't have them yet.

### Step 3: Ask for Figma access
Ask the file owner to invite you to the Hireup Figma file as an editor. The link is in `design-system.config.json`. Don't duplicate the file: the folder is linked to this exact file.

### Step 4: Ask for claude.ai access
Ask the owner to share the Hireup Design System in claude.ai with you, with edit access. The link is in `design-system.config.json`.

### Step 5: Install the heading font
Install the **New Burns** font on your computer. Headings in Figma won't display properly without it.

### Step 6: Add the Figma heading plugin
In the Figma desktop app, go to **Plugins → Development → Import plugin from manifest**. Pick `tools/figma-refresh-headings/manifest.json` from this folder.

Run **Hireup: Refresh headings** whenever headings show in the wrong font. This usually happens after Claude has built something in Figma.

### Step 7: Open the folder in Claude Code
Open the `hireup-design-system` folder in Claude Code. Claude reads the project's instructions (`CLAUDE.md`) automatically.

### Step 8: Send Claude this message

```
I'm new to the Hireup Design System. It's already set up, so don't run /setup.
Please run npm install, check npm run dev and npm run typecheck work, check I can
reach the Figma file and claude.ai design system in the config, and give me a
short tour: the prototype, the Flow menu, and the /sync, /style and
/design-review-doc shortcuts.
```

### Step 9: Open the prototype
Run `npm run dev`, then open http://localhost:5173. Use the **Flow** menu to jump between Worker and Client screens.

Every page and state has its own URL, so you can share a link to an exact screen.

### Step 10: Learn the house rules
- Run `/sync` after you change something, so code, Figma and claude.ai stay matched:
  - `/sync code` after a code change
  - `/sync design` after a Figma change
  - `/sync claude` after a claude.ai change
- Use `/design-review-doc` before you move prototype changes into the design system. It makes a review doc with a picture and a pick for every change.
- Use `/style <Component>` to turn a component designed in Figma into code.
- Never run `/setup`.

## Taking your own copy of the Figma file (only if needed)

If you duplicate the Figma file instead of using the shared one, its link changes. Tell Claude:

```
Relink Figma to <new Figma link>, then run /sync code.
```

## Sharing the folder

- If you zip the folder, leave out `node_modules` and `dist`. Both rebuild automatically.
- GitHub is better than zips: everyone works from one copy, with history.
