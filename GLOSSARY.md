# Design system template

A design system kept in three copies (code, a design file and a claude.ai Design System) that stay in step, started from a template and shaped by a small set of visual choices.

## The system and its copies

**Template**:
The clean starting point on `main` that a team copies to begin its own design system.
_Avoid_: boilerplate, starter (a starter is something else)

**System**:
One team's design system, created from the template by running setup, with its own name, theme and copies.
_Avoid_: instance, project

**Demo**:
The system named Base Design System, kept on the `demo` branch to show the template in use.
_Avoid_: example, sample

**System record**:
The handful of files that say which system this is and how it looks (its name and links, Theme, tokens, skins, sync history and screenshot baseline), and the only files that differ between the template and the demo.
_Avoid_: demo files, config (the config is one part of it)

**Copy**:
One of the three places a system lives: code, the design file, or the claude.ai Design System.
_Avoid_: side (except inside sync, where "side" names a copy), version

**Design file**:
The system's copy in a design tool, Paper or Figma.
_Avoid_: Figma file, Paper file (unless the tool matters), sticker sheet

**claude.ai Design System**:
The system's copy on claude.ai, which Claude reads when building with the system.
_Avoid_: artifact, claude.ai system

**Read-only copy**:
A copy that only receives changes and is never edited where it lives, as the claude.ai Design System is: changes to it are made in code or the design file, then synced.
_Avoid_: locked, synced from code (the page's own wording)

## Look and feel

**Theme**:
The set of choices a system's whole look is derived from, edited on the Theme page or artboard.
_Avoid_: brand, style guide

**Choice**:
One top-level visual decision in the Theme, such as the accent color, corner radius or density.
_Avoid_: setting, knob, option, seed

**Heading font**:
The typeface and weight for titles (dialog, popover and toast titles), which follows the body font unless the Theme sets its own.
_Avoid_: display font, title font

**Token**:
A named design value, such as `--ds-color-accent` or `--ds-radius-md`, that components use instead of raw values.
_Avoid_: variable (except for Figma's own variables), design value

**Usage note**:
One sentence on a token saying where it is used, and for a text color which surfaces it reads on, written once and shown wherever the token is listed.
_Avoid_: description, comment, token docs

**Mode**:
Light or dark: the two sets of values a color token can take, following the viewer's OS setting unless an app sets one.
_Avoid_: theme (the Theme is the choices), color scheme

**Tailwind theme**:
The class names (`bg-surface`, `p-4`, `text-text-muted`) that a Tailwind app uses to reach the system's tokens, generated from the tokens. It is not a copy and not the Theme: nothing syncs back from it.
_Avoid_: theme (alone), Tailwind config

**Category**:
A set of component parts whose shape the Theme can adjust together: controls (things you press or type into), containers (surfaces in the page) and overlays (anything floating). The template fixes which parts belong to which; small inner parts belong to none.
_Avoid_: group (a group is for finding components), family, tier

**Category adjustment**:
A category's own radius, shadow or border width, set in the Theme in place of following the global choice.
_Avoid_: category override (an override is a single hand-tuned token), category choice

**Dark choice**:
An optional accent or neutral for dark mode only, which replaces the one derived from the light choice.
_Avoid_: dark theme, dark override

**Override**:
A token that someone fine-tuned by hand, which keeps its value instead of following the Theme.
_Avoid_: custom token, tweak

**Preset**:
A named, ready-made set of choices to start a Theme from, such as Default or Wireframe.
_Avoid_: template, starter theme

**Direction**:
A named, complete Theme (choices, category adjustments and dark choices, but not overrides) that a system is trying out beside its current Theme, kept for comparing and reviewing until one becomes the Theme. Directions belong to code only; no other copy has them.
_Avoid_: draft, variant, preset (a preset ships with the template as a starting point)

**Skin**:
Everything visual about a component, built only from tokens, which can be switched on or off.
_Avoid_: theme (the Theme is the choices), styles

**Base**:
The structural minimum a component needs to work and be visible, always present, with no design of its own.
_Avoid_: reset, default styles

**Family**:
A set of components that share one base and one skin, such as Dialog, Alert Dialog and Drawer, named after its lead member; a component with no siblings is a family of one.
_Avoid_: group (a group is about purpose and finding components), variant

**Styled / unstyled**:
Whether a system starts with every component's skin on, or with bases only until each component is designed.
_Avoid_: themed, headless

## Working with it

**Sync**:
Bringing the other copies in line after one copy changes, naming the copy that changed.
_Avoid_: publish, push, update

**Conflict**:
A token changed in two copies since the last sync, where a person must choose which value wins.
_Avoid_: clash, merge conflict

**Component**:
A reusable piece of interface (a button, field, menu or dialog) as it exists in a copy: a React component in code; in the design file, a component set in Figma or a set of master frames in Paper.
_Avoid_: widget, element, primitive

**Part**:
A named piece of a component that a person places or fills in, such as a menu's Item or a dialog's Title.
_Avoid_: slot, subcomponent

**Component guide**:
The written guidance for one component (what it is for, what you provide, do's and don'ts, an example), written once and shown both in the claude.ai Design System and in the plugin.
_Avoid_: component README, component docs, usage doc

**Master frame**:
In a design tool without native components (Paper today), one drawing of one component in one combination of properties and state, bound to tokens and named the way Figma names that variant.
_Avoid_: instance, clone, symbol

**Interaction state**:
How a component looks while someone uses it: default, hover, active (held down), focus or disabled.
_Avoid_: pressed (Toggle's "on"), selected

**Utility**:
Something Base UI ships that isn't visual, such as a provider or helper, re-exported as is with no skin.
_Avoid_: component (for these)

**Group**:
A named set of components that share a purpose, such as Actions, Forms or Overlays, which orders them the same way in every copy so people can find them. A group is not a Theme category: groups are for finding components, and categories are for adjusting their look together.
_Avoid_: category, section, family

**Plugin**:
The system's guidance for Claude Code, generated from code and installed in the projects that build with the system. It is not a copy: nothing syncs back from it.
_Avoid_: skill (the plugin contains one), copy

**Package**:
The system's components and styles, built from code and released with a version number, which apps install and import. It is not a copy: it is code's output, and nothing syncs back from it.
_Avoid_: library (except for the code itself), bundle, primitives

**Release**:
One published version of the package, with the plugin and component guides that describe it, under one version number. The claude.ai Design System names the release it was built from but may run ahead of it.
_Avoid_: build, deploy, publish (publishing is one step of a release)

**Bundle**:
The system's components built into a single script and stylesheet for the claude.ai Design System to load. It is built from the same code and styles as the package.
_Avoid_: package, build

**Slug**:
The system's short, fixed, lowercase name, chosen once at setup, which names its plugin and stays the same if the system is renamed.
_Avoid_: id, handle

**Starter app**:
A ready-to-run app, already wired to a system's package and theme, where prototypes and products begin. Each new app is a one-time copy of it; later changes to the starter app never reach apps already made from it.
_Avoid_: template (the template is the design system's starting point), boilerplate app

**Stack preferences**:
The default tools a team's apps use (framework, styling, language, package manager, icons, hosting), which Claude follows when starting something new with the system. An existing project's own tools always win.
_Avoid_: tech stack settings, config
