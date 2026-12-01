# Design System Template

A ready-made design system you can make your own: set its look with a handful of choices, and it stays consistent everywhere your team works.

It lives in three places that are kept in step with each other:

| Where | Who it's for | What's there |
| --- | --- | --- |
| **Your design file**, in Paper or Figma | Designers | A Theme page for the big visual decisions, the color and type sheets, and every component in light and dark |
| **Claude** (claude.ai) | Everyone | The same system, ready for Claude to build prototypes, screens and flows with |
| **Code** | Engineers | The real, working components your product is built from |

Change something in one place, tell Claude where you changed it, and the other two catch up.

## Why it helps

- **You start from decisions, not a blank page.** About ten choices (your brand color, font, how rounded the corners are, how dense the layout feels) shape every button, form, menu and dialog at once.
- **Prototypes look like the real product.** Claude builds with the same components and colors your engineers ship, so what you test with people is what you'll launch.
- **Design and code don't drift apart.** When a designer adjusts a color, or an engineer changes a component, the other copies are updated rather than quietly falling out of date.
- **Light and dark mode come free.** Every choice produces both.
- **The basics are taken care of.** The components are built on [Base UI](https://base-ui.com), which handles keyboard use, focus and screen readers, so your team can spend its time on what makes the product different.

## How it works

### The Theme: about ten choices

Everything visual starts on one page, the **Theme**:

- **Colors:** your accent (the brand color for main actions), a tint for the grays, and colors for errors, success and warnings.
- **Type:** the font and the base text size, which sets the whole size scale.
- **Shape:** how rounded corners are, how compact or roomy controls feel, and how strong shadows are.

Change one, and every component follows. You don't have to pick dozens of shades of gray or a set of hover colors; they're worked out from your choices.

### Fine-tuning is kept

After the Theme, a designer can still adjust any single value, for example a slightly darker button hover color. That adjustment is remembered. If the Theme changes later, Claude asks whether to keep the adjustment or let it follow the new Theme.

### Staying in sync

You tell Claude which place changed, and it updates the other two. If the same thing was changed in two places since the last update, Claude shows you both versions and asks which to keep. Nothing is overwritten without you knowing.

## See one in use

This page is the blank template. To see a finished system made from it, look at **Base Design System** on the [`demo` branch](https://github.com/Future-Friendly-Studio/base-design-system/tree/demo) of the original template: the same components and pages, with its own name, Theme and design file. Everything you'd change during setup is all that differs between the two.

## Getting started

You'll need:

- **Claude Code**, Anthropic's app for working with Claude on projects like this one, signed in to your Claude account.
- **Paper or Figma** for the design file. In Figma, you need an editor seat on the team where the file will live.
- **About 15 minutes for the first-time setup**, and maybe a teammate who's comfortable with GitHub. You can also ask Claude Code to walk you through each step.

### 1. Make your own copy

Make a copy of this project for your team: on GitHub, click **Use this template** (your copy starts blank, without the demo), then download it to your computer. If you'd rather not, ask an engineer, or open Claude Code and ask it to "set up a copy of this design system template for me".

### 2. Start the setup

Open your copy in Claude Code and type **`/setup`**. Claude asks four questions:

1. **A name** for your design system.
2. **Paper or Figma.**
3. **Styled or unstyled** (see [Which starting point?](#which-starting-point) below).
4. **A starting look:** a neutral default, a black-and-white wireframe, or your brand described in a few words ("calm and trustworthy, deep green, rounded"), which Claude turns into choices for you.

Claude then creates your design file with **only the Theme page**, and stops.

### 3. Make the visual decisions

This is the designer's step. Open the design file and change the Theme:

- **Colors:** change the fill of each color swatch.
- **Font, size, corner radius, density and shadows:** edit the value next to each one. Density is `compact`, `default` or `comfortable`; shadows are `none`, `subtle` or `strong`.

If you'd like to see the effect instantly while you experiment, ask Claude to "open the live theme editor". It opens in your browser, every component updates as you drag a slider or pick a color, and a Save button keeps your choices.

### 4. Build everything

When the Theme looks right, type **`/setup`** again. Claude reads your choices and builds the rest: the full color and type sheets, every component in your design file, and your design system in Claude. This takes a few minutes, because drawing every component is the slow part. Claude reports its progress as it goes and gives you the links at the end.

## Which starting point?

| Choose **Styled** if… | Choose **Unstyled** if… |
| --- | --- |
| You want to get to prototypes fast | Your designers want to design every component themselves |
| The Theme's ten choices are enough to make it yours | You have an existing visual language to recreate |
| You're fine adjusting details later | You're happy to spend time up front |

- **Styled** starts with every component fully designed. The Theme restyles all of them at once, and you refine from there. This is the right choice for most teams.
- **Unstyled** starts with components that work but look plain, like a browser's default buttons and fields. Your design file gets a "to design" frame for each component. When a designer finishes one, they type `/style Button` (or `/style all`) and Claude turns the design into the real component.

You can mix the two. In a styled system, a designer can still redesign one component in the design file and use `/style` to bring it into the product.

## Day to day

Tell Claude what changed. Plain words work, or you can use the short commands:

| When… | Say to Claude | Or type |
| --- | --- | --- |
| A designer changed the Theme or a color in the design file | "I updated the accent color in Figma, please sync it" | `/sync design` |
| A designer redesigned a component | "I redesigned the Button in Paper, please bring it into code" | `/style Button` |
| An engineer changed something in code | "Sync the code changes" | `/sync code` |
| Someone edited the design system in Claude | "Sync the changes from claude.ai" | `/sync claude` |

Claude also keeps an eye out: when it changes code itself, it syncs afterwards, and if it notices unsynced changes it mentions them.

## Prototyping with Claude

Once setup is done, your design system is available to Claude:

- **In claude.ai:** ask Claude to make a prototype, a screen or a flow using your design system by name. For example: "Using Acme UI, mock up a sign-up flow with an email step and a plan picker." What you get uses your colors, type and components.
- **In Claude Code:** ask for a working prototype, for example "build a clickable settings page with our components". It uses the real components, so it behaves like the product: forms validate, menus open and dialogs trap focus.

## How each role uses it

**Designers**
- Own the Theme, and fine-tune single colors and sizes in the design file.
- In an unstyled system, design each component, then use `/style` to bring it into the product.
- Use the live theme editor to explore directions quickly before committing to one.

**Product managers**
- Ask Claude for prototypes that look and behave like the real product, to test ideas with customers or stakeholders before engineering time is spent.
- Trust that a prototype, the design file and the shipped product use the same building blocks.

**Product strategists**
- Explore brand directions cheaply: describe one in a sentence, see it applied across the whole system, and compare.
- Use one shared system so that work from different teams looks and feels like one product.

## Good to know

- **Your files are yours.** The design file and the design system in Claude belong to whoever ran `/setup`. Share them the usual way in Paper, Figma or claude.ai.
- **Figma or Paper.** In Figma you get real components, variables and styles that designers can use straight away in their own designs and prototypes. Paper's canvas is built on HTML and CSS, so its drawings stay close to the shipped components.
- **What syncs:** colors, type, sizes, spacing and the Theme sync both ways. Changes to how a component behaves (what it does when clicked, say) are made in code, then synced out.
- **Linking Figma components directly to code** (Figma's Code Connect) needs a Figma Organization or Enterprise plan. Everything else works on any plan with an editor seat.

## Words you'll see

- **Design system:** the shared set of styles and components a product is built from, plus the rules for using them.
- **Component:** a reusable piece of interface, like a button, text field, menu or dialog.
- **Token:** a named design decision, like "accent color" or "medium corner radius". Components use tokens instead of raw values, so changing a token changes everything that uses it.
- **Theme:** the ten or so top-level choices every token is worked out from.
- **Light and dark mode:** two versions of every color, so the product works in both.
- **Sync:** bringing the three copies (design file, Claude and code) back in line after one changes.

## For engineers

The [developer guide](docs/developers.md) covers what's in the repository, how setup and sync work under the hood, the scripts, and how to use the components in code. Claude's working rules for this project are in [`CLAUDE.md`](CLAUDE.md).
