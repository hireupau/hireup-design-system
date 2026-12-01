# Stack preferences ship pre-filled on `main`

The config's `stack` block (framework, styling, language, package manager, icons, hosting) is the one part of the System record that isn't blank on `main`. It carries the template's defaults (Next.js App Router, Tailwind v4, TypeScript, pnpm, lucide-react, Vercel), the blank-`main` CI check exempts it, and `/setup` offers whatever is there as the pre-filled answer. A team that forks the template changes its own defaults by editing one block of data.

## Considered Options

- **Blank on `main`, defaults hardcoded in `/setup`.** Rejected: the defaults would live in skill prose rather than data, and a fork would have to edit the skill to change them.

## Consequences

- The blank-check CI must skip `stack`, so demo values for it would not be caught; the demo uses the template's defaults, so there is nothing to leak.
