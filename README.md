# brainlife-lite

Conventions for UI, folder layout, file size, modularity, and tests are in [AGENTS.md](./AGENTS.md). Read that file before changing code.

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type aware lint rules:

- Configure the top-level `parserOptions` property like this:

```js
export default {
  // other rules...
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    project: ['./tsconfig.json', './tsconfig.node.json'],
    tsconfigRootDir: __dirname,
  },
}
```

- Replace `plugin:@typescript-eslint/recommended` to `plugin:@typescript-eslint/recommended-type-checked` or `plugin:@typescript-eslint/strict-type-checked`
- Optionally add `plugin:@typescript-eslint/stylistic-type-checked`
- Install [eslint-plugin-react](https://github.com/jsx-eslint/eslint-plugin-react) and add `plugin:react/recommended` & `plugin:react/jsx-runtime` to the `extends` list

### NiiVue

The embedded viewer is pinned to `@niivue/niivue` `1.0.0-rc.16` and uses the
WebGL2 backend. It uses the new `NiiVue` API, reactive display settings,
index-based mesh removal, and `destroy()` for cleanup. Each React effect owns
its canvas so file changes and StrictMode cannot destroy a newer GPU context.

Tracts load on demand as thin, three-sided tubes (rc.16 no longer uses the old
zero-radius line path). `niivueTracts.ts` repairs an rc.16 TCK reader defect that
omits the initial zero offset and repeats the final offset; it preserves the
vertices and streamline boundaries. Re-evaluate this workaround when upgrading
NiiVue again.

Focused checks:

```sh
npm run unit-test:ci -- src/features/ProjectDataS3/components/NiiVueViewer.spec.tsx src/features/ProjectDataS3/components/niivueTracts.spec.ts
npx playwright test -c playwright.niivue.config.mjs
```

Install Chromium with `npx playwright install chromium`, or set `PW_BROWSER_PATH`
to an existing Chromium executable. The browser test uses synthetic data and
needs no Brainlife login. Existing Zarr viewer selection remains on its current
path; the dependency upgrade alone does not enable a new LINC streaming UI.
