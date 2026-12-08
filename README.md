<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/brand/brainlife-mark-on-dark.svg">
    <img src=".github/brand/brainlife-mark-on-light.svg" alt="brainlife.io" width="140">
  </picture>
</p>

<h1 align="center">brainlife-lite</h1>

<p align="center">
  The brainlife.io web app. Brain data across scales: one place to analyze, share and publish it.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-active-brightgreen.svg" alt="Status: active">
  <a href="https://brainlife.io"><img src="https://img.shields.io/badge/brainlife.io-site-3b9fd0.svg" alt="brainlife.io"></a>
  <a href="https://brainlife.io/docs"><img src="https://img.shields.io/badge/Docs-brainlife.io%2Fdocs-005981.svg" alt="Documentation"></a>
  <a href="https://doi.org/10.1038/s41592-024-02237-2"><img src="https://img.shields.io/badge/DOI-10.1038%2Fs41592--024--02237--2-e57536.svg" alt="Nature Methods paper"></a>
</p>

## 🧠 At a glance

| | |
|---|---|
| 🧭 **What** | Single-page web app for brainlife.io: projects, datasets, Apps, processing pipelines, publications, public datasets (DANDI, BossDB, OpenNeuro) and in-browser viewers (NiiVue, Zarr) |
| 🧱 **Stack** | React 18 · TypeScript · Vite · Material UI (older screens: Chakra UI) · Vitest · Playwright |
| 🔌 **Talks to** | [warehouse-next](https://github.com/brainlife/warehouse-next) · [amaretti-next](https://github.com/brainlife/amaretti-next) · [auth-next](https://github.com/brainlife/auth-next) · [event](https://github.com/brainlife/event) · [brainlife-assistant](https://github.com/brainlife/brainlife-assistant) |
| 🌐 **Production** | API endpoints in [`.env.production`](.env.production) point at `brainlife.io/api/*` |
| 📐 **Conventions** | [AGENTS.md](AGENTS.md) (read before changing code) · [GLOSSARY.md](GLOSSARY.md) |

## 🚀 Quick start

You need Node.js (CI uses the current LTS) or Docker.

```bash
git clone https://github.com/brainlife/brainlife-lite && cd brainlife-lite
npm ci
npm run dev                 # http://localhost:5173, APIs from .env.development
```

`npm run prod` serves on port 3000 against the production APIs (`.env.production`). With Docker: `docker compose up` (port 5173), or `./scripts/build.sh` for a production build in a container.

## ⚙️ Configuration

All settings are Vite environment variables; copy [`.env.example`](.env.example) to `.env.local` to point the app at your own services.

| Variable | Purpose |
|---|---|
| `VITE_WAREHOUSE_API_URL` | Projects, datasets, Apps, publications |
| `VITE_AMARETTI_API_URL` | Tasks and processing |
| `VITE_AUTH_API_URL`, `VITE_AUTH_URL_LOGIN`, `VITE_AUTH_URL_LOGOUT` | Sign-in and JWTs |
| `VITE_EVENT_WS_URL` | Live task and dataset updates (WebSocket) |
| `VITE_ASSISTANT_API_URL`, `VITE_ASSISTANT_WS_URL` | brainlife assistant |

## 🧪 Tests

```bash
npm run lint
npm run unit-test:ci        # Vitest (also runs in CI)
npm run e2e-dev             # Playwright end-to-end tests
```

CI runs `npm run verify`, codespell and Playwright on every pull request.

Run `npm run verify` before calling work done or opening a pull request. It is the single check: type checking, lint (zero warnings allowed), unit tests and a production build. `npm run verify:e2e` runs the Playwright tests separately.

## 🗂️ Layout

`src/features/<Feature>` holds one folder per screen (Projects, ProjectData, Apps, Publications, PublicDatasets, ValidationEngine, …); shared layout and inputs live in `src/components`; the MUI theme is `src/themeMui.ts`. Design notes are in [`docs/`](docs).

<details>
<summary><b>🔬 NiiVue viewer notes</b></summary>

The embedded viewer is pinned to `@niivue/niivue` `1.0.0-rc.16` and uses the WebGL2 backend. It uses the new `NiiVue` API, reactive display settings, index-based mesh removal, and `destroy()` for cleanup. Each React effect owns its canvas so file changes and StrictMode cannot destroy a newer GPU context.

Tracts load on demand as thin, three-sided tubes (rc.16 no longer uses the old zero-radius line path). `niivueTracts.ts` repairs an rc.16 TCK reader defect that omits the initial zero offset and repeats the final offset; it preserves the vertices and streamline boundaries. Re-evaluate this workaround when upgrading NiiVue again.

Focused checks:

```sh
npm run unit-test:ci -- src/features/ProjectDataS3/components/NiiVueViewer.spec.tsx src/features/ProjectDataS3/components/niivueTracts.spec.ts
npx playwright test -c playwright.niivue.config.mjs
```

Install Chromium with `npx playwright install chromium`, or set `PW_BROWSER_PATH` to an existing Chromium executable. The browser test uses synthetic data and needs no brainlife login.

</details>

## 🔗 Related repositories

| Repository | Role |
|---|---|
| [warehouse-next](https://github.com/brainlife/warehouse-next) | Data and project API |
| [amaretti-next](https://github.com/brainlife/amaretti-next) | Task orchestration API |
| [auth-next](https://github.com/brainlife/auth-next) | Authentication API |
| [event](https://github.com/brainlife/event) | AMQP to WebSocket event gateway |
| [landing-next](https://github.com/brainlife/landing-next) | Public landing site |
| [docs](https://github.com/brainlife/docs) | User documentation |

## 📚 Citing

If you use brainlife.io in your work, please cite:

> Hayashi S, Caron BA, Heinsfeld AS, et al. brainlife.io: a decentralized and open-source cloud platform to support neuroscience research. *Nature Methods* 21:809–813 (2024). [doi:10.1038/s41592-024-02237-2](https://doi.org/10.1038/s41592-024-02237-2)

## 💰 Funding

brainlife.io is developed by the Pestilli Lab at The University of Texas at Austin and is publicly funded; acknowledging that support helps keep it running.

<details>
<summary>Grants (verified list, from <a href="https://github.com/brainlife/ezbids/blob/master/CREDITS.md#funding">ezbids CREDITS.md</a>)</summary>

| Funder | Award | Title |
|---|---|---|
| NIH NINDS | [U24NS140384](https://reporter.nih.gov/project-details/U24NS140384) | BRAIN CONNECTS: The Axonal Projectome EXchange (APEX) |
| NIH NIMH | [R01MH126699](https://reporter.nih.gov/project-details/R01MH126699) | Community-driven development of BIDS |
| NIH NIBIB | [R01EB030896](https://reporter.nih.gov/project-details/R01EB030896) | CRCNS US-France: open science and cloud computing of MEEG |
| NIH NIBIB | [R01EB029272](https://reporter.nih.gov/project-details/R01EB029272) | CRCNS US-France: lowering the barrier of entry to network neuroscience |
| NSF | [BCS-1636893](https://www.nsf.gov/awardsearch/showAward?AWD_ID=1636893), [2148729](https://www.nsf.gov/awardsearch/showAward?AWD_ID=2148729) | BD Spokes: Advanced Computational Neuroscience Network |
| NSF | [BCS-1734853](https://www.nsf.gov/awardsearch/showAward?AWD_ID=1734853), [2203524](https://www.nsf.gov/awardsearch/showAward?AWD_ID=2203524) | NCS-FO: Connectome mapping algorithms |
| NSF | [IIS-1912270](https://www.nsf.gov/awardsearch/showAward?AWD_ID=1912270), [2148700](https://www.nsf.gov/awardsearch/showAward?AWD_ID=2148700) | CRCNS US-German: DataLad |
| NSF | [ACI-1916518](https://www.nsf.gov/awardsearch/showAward?AWD_ID=1916518) | BD Hubs: Midwest Big Data Hub |
| Wellcome Trust | [226486](https://grantnav.threesixtygiving.org/grant/360G-Wellcome-226486_Z_22_Z) | Developing an international governance framework to advance global brain and mental health data equity and innovation |

</details>

## 🤝 Contributing

Issues and pull requests are welcome in this repository. For help using brainlife.io, see the [documentation](https://brainlife.io/docs).

## ⚖️ License

This repository does not include a license file yet.

<p align="center"><sub>brainlife.io · Brain data across scales. One place to analyze, share and publish it. · The University of Texas at Austin</sub></p>
