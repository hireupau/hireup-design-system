# The starter app is its own template repo per system

Each system whose stack preferences are Next.js App Router + Tailwind v4 gets a separate GitHub template repo, `<slug>-starter`, under the same owner and with the system repo's visibility. `/setup` pass 2 renders it from `templates/starter/` and creates it with `gh repo create --template`. A new app or prototype is a fresh repo made from it ("Use this template" or `gh repo create … --template`), with its own Vercel project. Apps copied from it never take its later changes; they stay current through the package and the plugin.

## Considered Options

- **A generated `starter/` folder in the system repo, like `plugin/`.** Rejected: starting an app means copying a subfolder out of a usually private repo (`tiged --mode=git`), which designers can't easily do, and `create-next-app --example` can't fetch from a private repo.
- **A `create-<slug>` package.** Rejected: another artifact to version and publish, for something a template repo does with GitHub's own tools.
- **One shared prototypes repo with a route per prototype.** Rejected: one deploy, one dependency set and unclear ownership; Vercel's per-repo preview URLs give each prototype its own link.

## Consequences

- `/sync` never touches the starter repo. `npm run starter -- update` re-renders `templates/starter/` and opens a PR on it; Dependabot there keeps its dependencies current.
- Apps can't install until the package has had its first release, so the starter is created by `/setup` but usable only after that.
- The demo gets `base-design-system-starter` for maintainer testing only.
