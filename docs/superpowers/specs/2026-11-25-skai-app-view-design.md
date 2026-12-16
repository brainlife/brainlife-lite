# SKAI app view: dedicated integrations beside the chat

Date: 2026-11-25
Repos: brainlife-lite (frontend), brainlife-assistant (agent tools)

## Intent

SKAI (connects.brainlife.io/skai) should host a small set of dedicated
integrations the way the Allen ABC Atlas hosts its viewer
(https://knowledge.brain-map.org/abcatlas): the integration's app fills most
of the page and the SKAI chat is a column on the left. The user talks to SKAI
and SKAI drives the app. TractsExplorer is the first integration; more follow.

Today SKAI shows any web page as a 300px card in a 40% column
(`ui_add_panel`, type `VISUALIZATION`), and the model chooses the URL freely.
In testing it invented `https://tractsexplorer.neurodata.io/`, a host that
does not exist, and the panel showed a broken page.

## Why this fits the workspace direction (proposed exception)

The workspace CLAUDE.md says brainlife.io is becoming the execution and
provenance layer that AI agents work through, that the web interface is no
longer the main product, and that new interface features are out of scope.
This proposal asks for an exception, on these grounds:

1. **It is the agent's surface, not the classic web UI.** SKAI is the agent.
   The app view is where a person watches and steers what the agent does in a
   dedicated tool. It touches only `src/features/Assistant/`; no classic page
   (projects, datasets, apps, pipelines) changes.
2. **It makes the agent contract stricter.** Today the model may put any
   https URL in an iframe, and it invented a nonexistent host in testing.
   `ui_open_app` replaces that, for integrations, with a typed tool: an enum
   of app ids and an exact address prefix checked in the page. That is the
   "clearer, stricter" work the direction asks for, applied to the client
   tool API.
3. **It is bounded.** The integration list is code, not a product surface;
   there is no admin UI, no new dependency, and no change to ordinary panels.
4. **It follows add, then switch, then remove.** `ui_add_panel` with
   `VISUALIZATION` stays; TractsExplorer's tool note falls back to it when a
   client lacks `ui_open_app`. Nothing is removed in this change.

Proposed follow-up, for Franco to decide separately: one line in the
workspace CLAUDE.md "Direction" saying that interfaces for watching and
steering agent work (SKAI) are in scope, so the next integration does not
need its own exception.

## Goals

- An **app view** layout in the SKAI page: chat column on the left, the
  integration filling the rest of the page, edge to edge, full height.
- A **list of integrations** kept in brainlife-lite: each has an id, a
  name, the address it may be shown from, and a start page.
- SKAI opens an integration only through a dedicated client tool that
  takes the integration id. The page refuses addresses outside the
  integration's allowed prefix, so the model can no longer invent hosts.
- Two ways in: SKAI opens the app during a conversation, or a direct link
  (`/skai?app=tractsexplorer`) opens SKAI with the app already showing.
- Shared conversations (`/skai/shared/:token`) replay in the same layout.

## Non-goals

- No change to how ordinary panels (plots, text, reasoning, project
  navigator) work when no integration is open.
- No app-to-SKAI messaging (the app telling SKAI what the user clicked). The
  integration keeps sending its context the way it does today, if at all.
- No admin UI for the integration list; it is code.
- TractsExplorer's own built-in SKAI column (its standalone page) stays as it
  is for now. Whether to retire it is a later decision.

## Anti-goals

- Any path by which an agent-supplied string becomes an iframe `src`
  outside an integration's allowed prefix. Note that integrations served
  from connects.brainlife.io itself (TractsExplorer is at
  `/tractsexplorer/`) are same-origin with the page that holds the JWT,
  so the allowed prefix must be exact, not just the origin.
- An app view that loses the conversation: switching into and out of it
  must keep the session, history and scroll position.

## Approaches considered

- **A. App view mode in the existing SKAI page (chosen).** One page; when an
  integration panel is present the layout flips. Reuses sessions, history,
  sharing and the existing panel/client-tool plumbing.
- B. A separate page per app (`/skai/apps/:id`). Cleaner URLs but duplicates
  the chat layout, and moving into an app from a normal conversation is a
  page navigation.
- C. Each app embeds its own SKAI chat (what TractsExplorer does now). Every
  integration rebuilds the chat and loses SKAI's history and sharing; works
  against SKAI being the host. Dropped.

Franco picked A.

## Design

### Integration list (brainlife-lite)

The list and its type live in `src/features/Assistant/hooks/useAssistant.consts.ts`
beside `CLIENT_TOOLS` (AGENTS.md: constants next to the code that uses them,
types next to their source):

```ts
export interface IIntegration {
    id: string;          // 'tractsexplorer'
    title: string;       // 'TractsExplorer'
    prefix: string;      // 'https://connects.brainlife.io/tractsexplorer/'
    startUrl: string;    // prefix + 'explorer.html?embed=1'
}
export const INTEGRATIONS: IIntegration[] = [ ... ];
```

**TractsExplorer's prefix** (checked live 2026-11-25): the production API
returns `panel_url = https://connects.brainlife.io/tractsexplorer/explorer.html?embed=1#thr=thr-15`,
so the prefix is `https://connects.brainlife.io/tractsexplorer/`, served from
the same origin as SKAI (the explorer answers with `X-Frame-Options:
SAMEORIGIN`). The README example `https://brainlife.io/tractexplorer` is stale.

**Per environment** (builder's call, using the existing `.env.*` pattern):
each integration's prefix comes from a `VITE_` variable, e.g.
`VITE_INTEGRATION_TRACTSEXPLORER_URL`, set in `.env.production` and
`.env.development` to the address above and in `.env.example` to a local one
(`http://localhost:8000/`). An integration whose variable is unset is left
out of the list (and of the tool's enum). `resolveIntegrationUrl` allows
`http:` only when the configured prefix itself is `http://localhost`.

`resolveIntegrationUrl(id, url?)` returns the URL to show: `url` when it is
https and starts with the integration's `prefix`, the integration's
`startUrl` when `url` is absent, and `null` (refused) otherwise. It goes in
`components/Panel.helpers.ts` beside `safeIframeUrl`, with a colocated spec.

### Client tool `ui_open_app`

Added to `CLIENT_TOOLS` and `PANEL_TOOLS`, handled like the navigator tools
(`NAVIGATE_TOOLS`):

```
ui_open_app { app: enum[ids of INTEGRATIONS], url?: string }
```

Description, in substance: "Open a dedicated app full-size beside the chat.
`url` must be one the app's own tools returned (e.g. TractsExplorer's
panel_url); omit it to open the app's start page. Repeat calls move the same
app."

It produces one panel with a fixed id (`app`) and a new type `APP`,
`content: { app, url }`, replaced in place on repeat calls (the same way the
navigator panel is). A refused URL is a no-op, and the acknowledgement to the
agent says why (the same path `buildPanelToolAck` uses for bad navigator
arguments). `replayPanels` handles it, so reloading a session or opening a
shared conversation restores the app.

`ui_add_panel` keeps accepting `VISUALIZATION` for other pages; it is not
locked down in this change. As already done for `ROUTE`, `ui_add_panel`,
`ui_update_panel` and `ui_remove_panel` cannot create or change the `APP`
panel (builder's call). The iframe stays mounted when switching tabs, so the
app keeps its state.

### Layout (Assistant.tsx, SharedConversation.tsx)

When an `APP` panel is present:

```
┌──────────────┬─────────────────────────────────────────┐
│ SKAI chat    │ TractsExplorer                  [✕]     │
│              │                                         │
│ (history,    │   app iframe, full height, edge to edge │
│  messages,   │                                         │
│  input)      │                                         │
│  ~30%        │                                         │
└──────────────┴─────────────────────────────────────────┘
```

- Chat column defaults to about 30% (clamped 360-560px). The existing divider
  still resizes it.
- The app area has a thin header with the app title and a close button;
  closing removes the `APP` panel and returns to the normal layout.
- Other panels opened while an app is showing appear as tabs in the app
  area's header (app first), so nothing is lost and the app keeps the space.
- With no `APP` panel, the page is exactly as today.

### Direct link

`/skai?app=<id>` (also with a session id): on load, if `<id>` is in
`INTEGRATIONS`, the app opens with its start URL. An unknown id is ignored.
Login still goes through the existing auth redirect, which already stashes
and restores the query string.

**A link-opened app is part of the conversation** (decided). Panels are
rebuilt only from history (`replayPanels` reads the ACTION reasoning steps
behind panel tool calls), so an app the page opens on its own would vanish on
reload, be missing from shared conversations, and be invisible to the agent.
To avoid that, the page records it the way the agent's own calls are
recorded:

- **Recommended:** once the session exists, the page sends a `TOOL_CALL`
  (`{tool: "ui_open_app", arguments: {app}}`), the existing direct-tool-call
  path (`process_tool_call` in brainlife-assistant, already used by
  `useChatComposer` and the DANDI token flow). The resulting ACTION step is
  persisted, so reload, sharing and the agent's history all see the app.
  **Open for review:** an unsolicited `TOOL_CALL` currently falls back to
  pumping the result through `process_query`, i.e. an LLM turn. For this
  call that turn is unwanted (no reply needed). Does it need a "record only"
  path for client tools, and is the ACTION step persisted for a client tool
  on this path?
- **Fallback:** the page sends a `CONTEXT` message (`{platform: "ui", data:
  {app: {id, url}}}`) and brainlife-assistant persists client `CONTEXT` for
  platform `ui` (today `ingest` does not persist client `CONTEXT`). The page
  restores the app from `session.context.ui.app` when no `ui_open_app` call
  is in history. More new code, but no LLM turn.

The app stays open across the first message, which creates the session and
rewrites the address to `/skai/<id>` (the `APP` panel must survive that
navigation). "New chat" and switching sessions behave as for other panels:
they clear it, and a session that recorded an app restores it.

### Agent side (brainlife-assistant)

- TractsExplorer's tool note (`VIEW_NOTE` in
  `api/assistant_api/mcps/tractexplorer/server.py`) changes to: show results
  with `ui_open_app` (`app: "tractsexplorer"`, `url: panel_url`); never write
  a TractsExplorer URL yourself; to just open the explorer, call `ui_open_app`
  without `url`. Fallback when the client lacks `ui_open_app`: `ui_add_panel`
  with `panel_url` as today.
- The panel_url freshness tag (`#...&n=<hex>`) stays: the iframe only
  navigates when its src changes.

### TractsExplorer side

Already in place: `explorer.html?embed=1#<view>` hides its own SKAI column
and moves the view when the hash changes, without reloading. The login fix on
branch `skai-login-callback` (brainlife.io signin callback) is needed for its
standalone page, not for the app view.

## Left to the builder

- Narrow screens (under ~900px): proposal is chat and app as two tabs.
- Exact styling of the app header and tabs, following the existing Panel card,
  with MUI components (`Tabs`, `IconButton`) and small `sx` overrides only.
- File layout: the app area is likely its own component
  (`components/AppView.tsx`) used by both `Assistant.tsx` (295 lines) and
  `SharedConversation.tsx`, keeping each under the AGENTS.md size limits.

## Repo rules that apply

- brainlife workspace CLAUDE.md: branch + PR for human review, never deploy,
  tests first, docs in the same PR, one purpose per PR. It also says new web
  interface features are out of scope; the case for an exception is in "Why
  this fits the workspace direction" above (Franco to confirm).
- Expected PRs: (1) brainlife-lite app view, (2) brainlife-assistant
  TractsExplorer tool note, (3) TractsExplorer login fix. Reviewer: Anibal
  Sólon (`anibalsolon`).
- Whether the divider position in app view is remembered per user
  (localStorage) or reset each time.
- Test coverage: `resolveIntegrationUrl`, `applyPanelTool` for `ui_open_app`,
  `replayPanels`, and the layout switch.
