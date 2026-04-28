# horse-racing

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
pnpm install
```

### Compile and Hot-Reload for Development

```sh
pnpm dev
```

### Type-Check, Compile and Minify for Production

```sh
pnpm build
```

### Run Unit Tests with [Vitest](https://vitest.dev/)

```sh
pnpm test:unit
```

### Run End-to-End Tests with [Playwright](https://playwright.dev)

On a clean checkout, the four-command sequence is:

```sh
pnpm install                  # install all JS dependencies
pnpm exec playwright install  # download chromium binary (~150MB) — first run only
pnpm test:unit                # Vitest unit suite
pnpm test:e2e                 # Playwright E2E suite (chromium-only, dev-server auto-spawns)
```

`pnpm install` does not download browser binaries on its own (a known pnpm-vs-npm difference — see [microsoft/playwright#32072](https://github.com/microsoft/playwright/issues/32072)). The dedicated `pnpm exec playwright install` step is required once per machine.

The dev server is started automatically by `playwright.config.ts` (`webServer.command`), so you do NOT need to run `pnpm dev` separately. To exercise the production build path locally, set `CI=1`:

```sh
CI=1 pnpm test:e2e
```

This switches Playwright to drive `pnpm preview` on port 4173 instead of `pnpm dev` on 5173, which is what runs in headless / CI environments.

```sh
# Run a single spec
pnpm test:e2e e2e/happy-path.spec.ts

# Run with Playwright's interactive debugger
pnpm test:e2e --debug
```

### Lint with [ESLint](https://eslint.org/)

```sh
pnpm lint
```
