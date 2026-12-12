# Assistant communication protocol

How the browser client (the `Assistant` feature, shown to users as SKAI) talks to the assistant backend: the HTTP API, the WebSocket connection, every message type, client-side tools, and the end-to-end flows.

This is written for engineers changing either side of the connection, or building another client. It describes what the code does today, checked against this repository and `brainlife-assistant` at commit `0bc5720`. Where the two sides disagree, or a message exists on only one side, the text says so and [section 10](#10-known-gaps) collects those cases.

## Contents

1. [Overview](#1-overview)
2. [Configuration](#2-configuration)
3. [Authentication](#3-authentication)
4. [HTTP API](#4-http-api)
5. [WebSocket connection](#5-websocket-connection)
6. [Message reference](#6-message-reference)
7. [Client tools](#7-client-tools)
8. [End-to-end flows](#8-end-to-end-flows)
9. [Client state](#9-client-state)
10. [Known gaps](#10-known-gaps)
11. [Changing the protocol](#11-changing-the-protocol)

## 1. Overview

The client uses two transports, both carrying JSON:

-   **HTTP** for tickets and session management: create, list, load, delete, share, feedback, and cancelling jobs.
-   **WebSocket** for the live conversation: user turns go up, and the agent's reasoning, answers, forms, and tool requests come down.

```text
Browser                 Backend API (Tornado)        RabbitMQ            Agent / job poller
   |  HTTP (Bearer JWT)       |                         |                      |
   |------------------------->|  MongoDB (sessions)     |                      |
   |                          |                         |                      |
   |  WebSocket /ws?ticket=   |  exchange "input"       |                      |
   |=========================>|------------------------>|--------------------->|
   |                          |  exchange "output"      |                      |
   |<=========================|<------------------------|<---------------------|
```

The WebSocket handler does not run the agent. It publishes inbound messages to the `input` exchange, keyed by session id, and forwards anything on the `output` exchange for that session to the sockets subscribed to it. Replies are therefore asynchronous, with no request/response pairing on the socket.

### Terms

| Term            | Meaning                                                                                            |
| --------------- | -------------------------------------------------------------------------------------------------- |
| **Session**     | A saved conversation: an `id`, an optional `name`, and an ordered `history` of messages.           |
| **Message**     | One item in a conversation, identified by `type`, with a `content` shape that depends on the type. |
| **Envelope**    | The `{ sessionId, message }` wrapper around every WebSocket frame that belongs to a session.       |
| **Persisted**   | Stored in the session's `history`, and so returned when the session is loaded.                     |
| **Ephemeral**   | Forwarded to open sockets only. A client that isn't connected never sees it.                       |
| **Client tool** | An action the agent asks the browser to perform, such as opening a panel.                          |
| **Job**         | Long-running work tracked by the backend poller and reported through `TASK_STATUS`.                |

### Where the code lives

| Concern                     | This repository                                                                      | `brainlife-assistant/api/assistant_api`          |
| --------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------ |
| Wire types                  | `src/features/Assistant/contexts/AssistantContext.types.ts`                          | no shared schema; plain dicts                    |
| Socket and message handling | `src/features/Assistant/hooks/useAssistant.ts`, `src/lib/useWebSocket.tsx`           | `api/websocket.py`                               |
| State transitions           | `src/features/Assistant/hooks/useAssistant.helpers.ts`                               | `agents/agent.py` (`ingest`)                     |
| Advertised client tools     | `src/features/Assistant/hooks/useAssistant.consts.ts`                                | `agents/react/llm_integration.py`                |
| HTTP calls and handlers     | `src/domains/assistant/assistantQueries.ts`, `src/features/Assistant/hooks/use*.tsx` | `api/session.py`, `api/ticket.py`, `api/auth.py` |
| Jobs                        | `src/features/Assistant/components/TaskStatusBar.tsx`                                | `jobs/poller.py`, `jobs/types.py`                |
| Timestamp normalization     | `src/features/Assistant/normalize.ts`                                                | `utils.py` (`now`)                               |

## 2. Configuration

| Variable                 | Used for                    | Notes                                                                                                                                                                                                                                                                                      |
| ------------------------ | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `VITE_ASSISTANT_API_URL` | Base URL of every HTTP call | The client appends paths that start with `/`, so a trailing slash produces `//sessions`. The local backend's routes don't match a double slash, so leave it off for local development. `.env.production` has a trailing slash, and the proxy in front of that deployment has to accept it. |
| `VITE_ASSISTANT_WS_URL`  | Base URL of the socket      | Required. If unset, the client builds `undefined/ws?ticket=…` and never connects. `.env.example` and `.env.production` use a protocol-relative value (`//host`), which relies on the browser accepting relative WebSocket URLs.                                                            |

Session URLs in the app are `/skai` for a new chat, `/skai/:sessionId` for a saved one, and `/skai/shared/:shareToken` for the public read-only view.

## 3. Authentication

### HTTP

Send the Brainlife JWT on every request:

```http
Authorization: Bearer <JWT>
```

`src/app/axios.config` adds this header. The backend takes the user from the token's `id` claim, falling back to `sub`. A request with no token gets `403`. Error responses have the body `{ "error": "Unauthorized" }` for `401`/`403` and `{ "error": "Error" }` otherwise.

`GET /shared/{shareToken}` is the one conversation endpoint that needs no token. The `/reviews` endpoints also exist on the server but aren't part of this protocol.

### WebSocket

Browsers can't set headers on a WebSocket, so the connection uses a ticket:

1. Call `GET /ticket` with the JWT to get a ticket.
2. Open `/ws?ticket=<ticket>`. The ticket identifies the user for the life of the socket.
3. Send `SUBSCRIBE` for the session. The server closes the socket if that session doesn't belong to the user.

Ticket rules:

-   **Single use.** Opening a socket consumes the ticket, and a second socket with the same ticket is closed. Each new connection needs a new ticket.
-   **Short lived.** Tickets older than 30 seconds are removed by a cleanup that runs every 15 seconds, so one can last up to about 45 seconds. Open the socket right after fetching it.
-   **One per user.** While a ticket is unused, `GET /ticket` returns that same ticket. Two tabs fetching at the same moment can receive the same value, and the second to connect is closed.
-   **Server memory only.** Tickets are lost if the API restarts, and aren't shared between API processes.

A bad ticket closes the socket right after it opens, with no error message.

## 4. HTTP API

All paths are relative to `VITE_ASSISTANT_API_URL`. Session ids are UUIDs.

| Method   | Path                                           | Purpose                        | Success               | Used by client |
| -------- | ---------------------------------------------- | ------------------------------ | --------------------- | -------------- |
| `GET`    | `/ticket`                                      | Get a WebSocket ticket         | `200 { ticket }`      | Yes            |
| `GET`    | `/sessions`                                    | List the user's sessions       | `200 { sessions }`    | Yes            |
| `POST`   | `/sessions`                                    | Create a session               | `200 { session }`     | Yes            |
| `DELETE` | `/sessions`                                    | Delete all the user's sessions | `204`                 | No             |
| `GET`    | `/sessions/{id}`                               | Load one session               | `200 { session }`     | Yes            |
| `DELETE` | `/sessions/{id}`                               | Delete one session             | `204`                 | Yes            |
| `POST`   | `/sessions/{id}/share`                         | Create a share link            | `200 { share_token }` | Yes            |
| `DELETE` | `/sessions/{id}/share`                         | Revoke the share link          | `204`                 | No             |
| `GET`    | `/shared/{shareToken}`                         | Read a shared session, no auth | `200 { session }`     | Yes            |
| `POST`   | `/sessions/{id}/messages/{messageId}/feedback` | Rate a message                 | `204`                 | Yes            |
| `DELETE` | `/sessions/{id}/messages/{messageId}/feedback` | Clear a rating                 | `204`                 | No             |
| `DELETE` | `/sessions/{id}/jobs/{jobId}`                  | Cancel a running job           | `204`                 | Yes            |

Deleting is soft: a `deleted_at` timestamp is set and the data stays in the database.

### Timestamps

The server sends snake_case timestamps in UTC, for example `"2026-11-04T12:00:00Z"`: `created_at` and `updated_at` on sessions, `sent_at` on messages. `normalize.ts` converts these to `createdAt`, `updatedAt`, and `sentAt` as they enter the client. `sentAt` stays a string at runtime, even though `IMessage` types it as `Date`.

### `GET /sessions`

Returns every non-deleted session for the user, without `history`, in no guaranteed order. The client sorts by most recent activity.

```json
{
    "sessions": [
        {
            "id": "7f6c1d7e-…",
            "user": "42",
            "name": null,
            "context": {},
            "created_at": "2026-11-04T12:00:00Z",
            "updated_at": "2026-11-04T12:05:00Z"
        }
    ]
}
```

### `POST /sessions`

The body is optional. With a non-empty `name`, the server returns the user's existing session with that name if there is one. The client sends `{}`, so it always gets a new session, created when the user sends their first message.

```json
{ "name": "optional name" }
```

```json
{
    "session": {
        "id": "7f6c1d7e-…",
        "user": "42",
        "name": null,
        "context": {},
        "history": [],
        "created_at": "2026-11-04T12:00:00Z",
        "updated_at": "2026-11-04T12:00:00Z"
    }
}
```

### `GET /sessions/{id}`

Returns the session with its history prepared for display, or `404` if the user doesn't own it.

```json
{
    "session": {
        "id": "7f6c1d7e-…",
        "user": "42",
        "name": null,
        "history": ["<message>", "…"],
        "context": { "entities": {} },
        "pending_jobs": ["<job>", "…"],
        "created_at": "2026-11-04T12:00:00Z",
        "updated_at": "2026-11-04T12:05:00Z"
    }
}
```

Before responding, the server changes `history` in two ways:

-   `CONTEXT` messages are removed.
-   `FORM_RESPONSE` messages are removed and folded into the `FORM` they answer, as `content.response`.

`pending_jobs` lists every job linked to the session, including finished ones, with the job fields from [`TASK_STATUS`](#task_status) plus server bookkeeping such as `session_id` and `submitted_at`. The client treats this list as its task list when loading a session.

### `POST /sessions/{id}/share`

Creates a new random token and returns it. The client builds the link as `<origin>/skai/shared/<token>`.

```json
{ "share_token": "c2a4…" }
```

**Each call replaces the previous token, so any link already handed out stops working.** The client calls this every time the user presses Share.

### `GET /shared/{shareToken}`

Needs no authentication, and returns `404` for an unknown or revoked token, or a deleted session. The session has a reduced set of fields and no `id`:

```json
{
    "session": {
        "user": "42",
        "name": null,
        "history": ["<message>", "…"],
        "created_at": "2026-11-04T12:00:00Z",
        "read_only": true
    }
}
```

`history` gets the same treatment as `GET /sessions/{id}`, and holds everything else stored in the session. That includes reasoning steps with their `llm_calls`, tool arguments, and tool results. Anyone with the link can read those through the API, whether or not the page displays them.

### Feedback

```json
{ "feedback": "up" }
```

`feedback` must be `"up"` or `"down"`, otherwise the response is `400`. `messageId` must be a server-assigned id, or the response is `404`. The value is saved on the message and returned as `feedback` when the session is loaded. The client marks the message immediately and only logs a failed request, so the mark stays even if saving fails.

### Cancelling a job

Only a job that is still pending can be cancelled. A job that already finished, or a repeated cancel, gets `404`. The client doesn't change the task until the request succeeds, and on `404` it leaves the task as it is and waits for the real status to arrive.

## 5. WebSocket connection

### Opening

The socket opens once the client has a session id and a ticket:

```text
${VITE_ASSISTANT_WS_URL}/ws?ticket=<ticket>
```

Right after `onopen`, the client sends, in order:

1. `SUBSCRIBE`
2. `CLIENT_CAPABILITIES`
3. Any messages queued while the connection wasn't ready

`SUBSCRIBE` must come first, because it is what connects the socket to the session's outbound messages. The queue holds messages sent before the session existed or while the socket was down. That lets the first message of a new chat wait while the session and ticket are created.

### Reconnecting and heartbeats

The client has no reconnect logic. If the socket closes, messages keep queueing but nothing reopens the connection until the user loads another session or starts a new chat. It doesn't send `PING` either.

### Envelope

Every session frame, in both directions, is JSON with this shape:

```json
{
    "sessionId": "7f6c1d7e-…",
    "message": {
        "id": "…",
        "type": "TEXT",
        "author": "AGENT",
        "content": "…",
        "sent_at": "2026-11-04T12:00:00Z"
    }
}
```

The fields differ by direction:

| Field                | Client → server                                              | Server → client                                                                                           |
| -------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| `id`                 | Client UUID, which the server replaces                       | Server UUID on persisted messages; absent on `CLIENT_TOOL`, `MESSAGE_DEFER`, `TASK_STATUS`, and `CONTEXT` |
| `type`               | Required                                                     | Always present                                                                                            |
| `author`             | Ignored; the server sets the authenticated user              | `"AGENT"` on persisted messages, `"SYSTEM"` on `TASK_STATUS`, absent on the other ephemeral types         |
| `content`            | Depends on `type`                                            | Depends on `type`                                                                                         |
| `sentAt` / `sent_at` | Client sends `sentAt`, and the server adds its own `sent_at` | `sent_at` on persisted messages                                                                           |
| `link`               | Not used                                                     | Set on an answer with provenance and on its `PROVENANCE` message                                          |
| `ephemeral`          | Not used                                                     | `true` on `TASK_STATUS`; the client ignores it                                                            |

Two frames don't use the envelope: `PONG` is `{"message":{"type":"PONG"}}` and a frame without `message` gets `{"error":"missing"}`.

### Message ids

The client gives each outgoing message a UUID, but the server stores it under a new UUID and reports the pair in [`MESSAGE_DEFER`](#message_defer). References to a stored message, such as feedback and `FORM_RESPONSE.reference`, need the server's id.

### Delivery

-   **Order:** frames for a session arrive in the order the agent produced them. Job status comes from a separate process, so it can interleave with the conversation.
-   **Missed frames:** nothing is replayed to a socket. To catch up, load the session over HTTP. Ephemeral frames sent while disconnected are gone for good.
-   **Several sockets on one session:** each socket has its own queue, and each queue's consumer writes to every socket on the session, so with two sockets a frame can arrive twice on each. Handle frames idempotently. The client does this by `id` for answers, and by `job_id` for tasks.

## 6. Message reference

### Summary

"Live" is what the client does when the frame arrives on the socket. "From history" is what it does when loading a session.

| Type                                          | Direction       | Persisted              | Live                       | From history                |
| --------------------------------------------- | --------------- | ---------------------- | -------------------------- | --------------------------- |
| [`SUBSCRIBE`](#subscribe)                     | client → server | No                     | n/a                        | n/a                         |
| [`UNSUBSCRIBE`](#unsubscribe)                 | client → server | No                     | Never sent                 | n/a                         |
| [`CLIENT_CAPABILITIES`](#client_capabilities) | client → server | No                     | n/a                        | n/a                         |
| [`TEXT`](#text)                               | both            | Yes                    | Shown                      | Shown                       |
| [`FORM`](#form)                               | server → client | Yes                    | Shown                      | Shown                       |
| [`FORM_RESPONSE`](#form_response)             | client → server | Yes, folded when read  | n/a                        | Inside its `FORM`           |
| [`REASONING_STEP`](#reasoning_step)           | server → client | Yes                    | Grouped into a trace       | Grouped into a trace        |
| [`PROVENANCE`](#provenance)                   | server → client | Yes                    | Attached to its answer     | Attached to its answer      |
| [`MESSAGE_DEFER`](#message_defer)             | server → client | No                     | See [gaps](#10-known-gaps) | n/a                         |
| [`CLIENT_TOOL`](#client_tool)                 | server → client | No                     | Runs the tool              | Rebuilt from `ACTION` steps |
| [`TOOL_CALL`](#tool_call)                     | client → server | No                     | n/a                        | n/a                         |
| [`TASK_STATUS`](#task_status)                 | server → client | No                     | Updates the task list      | From `pending_jobs`         |
| [`CONTEXT`](#context)                         | server → client | Yes, removed when read | Logged and ignored         | Not returned                |
| [`JOB_RESULT`](#job_result)                   | internal        | Yes                    | Not sent to clients        | Returned, renders nothing   |
| [`PING` / `PONG`](#ping-and-pong)             | both            | No                     | Never sent                 | n/a                         |
| [`PLOT`](#plot)                               | server → client | n/a                    | Shown                      | Shown                       |
| [`PLAN`](#plan-and-visualization)             | server → client | n/a                    | Logged and ignored         | Shown                       |
| [`VISUALIZATION`](#plan-and-visualization)    | server → client | n/a                    | Logged and ignored         | Shown                       |

`REASONING` also appears in the client's `EMessageType`, but it never crosses the wire. It is the client's own message that groups a run of `REASONING_STEP`s.

Unknown types are logged with `console.warn` and otherwise ignored, so the server can add new types safely.

### `SUBSCRIBE`

Connects the socket to a session's outbound messages. The server closes the socket if the session doesn't exist or belongs to someone else.

```json
{
    "sessionId": "7f6c1d7e-…",
    "message": {
        "id": "…",
        "type": "SUBSCRIBE",
        "author": "42",
        "content": "<JWT>",
        "sentAt": "2026-11-04T12:00:00.000Z"
    }
}
```

The client sends its JWT as `content`, but the server currently ignores it. The code that stored it is commented out.

### `UNSUBSCRIBE`

Detaches the socket from a session. `content` isn't used. The client just closes the socket instead.

### `CLIENT_CAPABILITIES`

Tells the agent which tools this client can run. The agent keeps the list per session and doesn't reply.

```json
{
    "type": "CLIENT_CAPABILITIES",
    "content": {
        "platform": "brainlife",
        "tools": [
            {
                "name": "ui_remove_panel",
                "description": "Remove a specific panel from the browser UI.",
                "arguments": {
                    "id": { "type": "string", "description": "ID of the panel to remove." }
                }
            }
        ]
    }
}
```

Each tool needs a non-empty `name`. `description` and `arguments` are optional. The server drops a malformed tool with a warning and keeps the rest. If `tools` isn't a list, the session ends up with no client tools. [Section 7](#7-client-tools) lists what the client advertises.

The list is held in the agent's memory, so it doesn't survive an agent restart, and the client only sends it when a socket opens.

### `TEXT`

A chat turn. From the client, `content` is the text as typed. From the agent, `content` is Markdown and may include `panel://<panel-id>` links, which bring that panel into view when clicked.

```json
{
    "type": "TEXT",
    "id": "…",
    "author": "AGENT",
    "content": "Donepezil inhibits **acetylcholinesterase**. See [the table](panel://targets).",
    "sent_at": "2026-11-04T12:00:00Z",
    "link": "b1c0…"
}
```

-   `link` appears only when a [`PROVENANCE`](#provenance) message will follow.
-   The client shows its own message as soon as it is sent, without waiting for the server.
-   A frame whose `id` matches an existing message replaces it and moves it to the end. The backend currently gives every message a new id, so it doesn't use this for streaming.
-   Any new agent message marks the trace before it as finished.
-   The agent also uses `TEXT` for failures, such as a tool call error or running out of iterations. These look like normal answers.

### `FORM`

A question for the user. A trailing unanswered `FORM` suspends the turn: the client shows it above the input, and blocks text messages until it is answered. The backend's `ask_user` tool produces forms with one `TEXT_INPUT` or `ENUM_INPUT` field whose id is `answer`.

```json
{
    "type": "FORM",
    "id": "f1a2…",
    "author": "AGENT",
    "content": {
        "fields": [
            {
                "id": "answer",
                "type": "ENUM_INPUT",
                "label": "Which atlas should I use?",
                "required": true,
                "options": [
                    { "id": "AAL", "option": "AAL" },
                    { "id": "Schaefer", "option": "Schaefer" }
                ],
                "multiple": false
            }
        ],
        "submitLabel": "Send"
    },
    "sent_at": "2026-11-04T12:00:00Z"
}
```

`content` fields:

| Field         | Type                | Meaning                                                                                                    |
| ------------- | ------------------- | ---------------------------------------------------------------------------------------------------------- |
| `id`          | string, optional    | Reference to use in the reply. Falls back to the message `id`, which is the normal case for server forms.  |
| `fields`      | array, optional     | Questions, shown one per tab. With none, only the submit button shows, which makes it a confirmation.      |
| `submitLabel` | string, optional    | Submit button text. Defaults to `Send`.                                                                    |
| `response`    | object, optional    | The folded answer, `{ "content": { "reference", "responses" } }`. A form with this is treated as answered. |
| `clientTool`  | object, client only | Set on forms the client creates itself. See [DANDI token](#credential-tools).                              |

Each entry in `fields`:

| Field                    | Applies to       | Meaning                                                      |
| ------------------------ | ---------------- | ------------------------------------------------------------ |
| `id`, `type`, `label`    | all              | Required. `label` is rendered as Markdown for `TEXT`.        |
| `required`               | all              | Blocks submitting until answered.                            |
| `disabled`               | all              | Read-only input.                                             |
| `defaultValue`           | all              | Initial value.                                               |
| `placeholder`            | text and numeric | Input hint.                                                  |
| `min`, `max`             | `NUMERIC_INPUT`  | Limits passed to the input. Not enforced on submit.          |
| `minLength`, `maxLength` | `TEXT_INPUT`     | Limits passed to the input. Not enforced on submit.          |
| `options`                | select types     | `[{ id, option }]`.                                          |
| `multiple`               | select types     | Allows picking several.                                      |
| `secret`                 | text             | Masks the input and hides the value in the answered summary. |

Field types, and the value each sends back:

| `type`                                         | Shown as                      | Value in the response                             |
| ---------------------------------------------- | ----------------------------- | ------------------------------------------------- |
| `TEXT`                                         | Static Markdown, not an input | Left out of the response                          |
| `TEXT_INPUT`                                   | Text box                      | string                                            |
| `NUMERIC_INPUT`                                | Number box                    | number                                            |
| `BOOLEAN_INPUT`                                | Yes and No buttons            | `true` or `false`                                 |
| `ENUM_INPUT`, `PLATFORM_SELECT`, `TOOL_SELECT` | Option buttons                | option `id`; with `multiple`, ids joined with `,` |

An optional field left empty is sent as `null`.

### `FORM_RESPONSE`

The answer to a `FORM`. `reference` is the form's id.

```json
{
    "type": "FORM_RESPONSE",
    "content": {
        "reference": "f1a2…",
        "responses": [{ "id": "answer", "value": "AAL" }]
    }
}
```

The agent resumes the turn it paused. If that turn is gone, for example after an agent restart or on a stale form, the agent treats the answer as a new question. The answers are stored in the session, so don't use a `FORM` for anything secret. Secret values use a `TOOL_CALL`, which isn't stored.

The client also folds the answer into the form locally, the same way the server does when reading. That closes the prompt right away and shows the answers as the user's reply.

### `REASONING_STEP`

One step of the agent's reasoning loop, sent as it happens.

```json
{
    "type": "REASONING_STEP",
    "id": "r1…",
    "author": "AGENT",
    "sent_at": "2026-11-04T12:00:00Z",
    "content": {
        "phase": "action",
        "content": "Calling uniprot-get_entry",
        "tool_name": "uniprot-get_entry",
        "tool_arguments": { "accession": "P22303" },
        "tool_result": null,
        "considered_tools": null,
        "iteration": 2,
        "start_time": 1793793600.12,
        "elapsed_time": 0.84,
        "llm_calls": null
    }
}
```

| Field              | Type           | Meaning                                                                                                                                  |
| ------------------ | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `phase`            | string         | `planning`, `thought`, `tool_consideration`, `action`, `observation`, or `final_answer`. The client labels an unknown phase by its name. |
| `content`          | string         | Text for the step.                                                                                                                       |
| `tool_name`        | string or null | Tool used in `action`, and repeated in `observation`.                                                                                    |
| `tool_arguments`   | object or null | Arguments, set on `action`. Null on `observation`.                                                                                       |
| `tool_result`      | object or null | Result, set on `observation`.                                                                                                            |
| `considered_tools` | array or null  | `[{ name, reason }]`, set on `tool_consideration`.                                                                                       |
| `iteration`        | number         | Which pass through the loop this belongs to.                                                                                             |
| `start_time`       | number         | Seconds since the epoch.                                                                                                                 |
| `elapsed_time`     | number         | Seconds the step took.                                                                                                                   |
| `llm_calls`        | array or null  | LLM calls made during this step, for debugging: `{ messages, tools, response, tool_calls, error, start_time, elapsed_time }`.            |

The client groups consecutive steps into one `REASONING` message whose content is `{ steps, complete }`. A group is complete when a `final_answer` step arrives, or when any other agent message follows. A step whose `id` is already in the current group replaces the earlier copy.

`ACTION` steps also matter after the fact: they are the only stored record of panel changes, because `CLIENT_TOOL` isn't persisted. See [Rebuilding panels](#rebuilding-panels).

### `PROVENANCE`

Evidence behind an answer. It follows the `TEXT` message it describes, with the same `link`, and appears only when the agent produced citations for that answer.

```json
{
    "type": "PROVENANCE",
    "id": "p1…",
    "author": "AGENT",
    "link": "b1c0…",
    "sent_at": "2026-11-04T12:00:00Z",
    "content": {
        "segments": [{ "text": "Donepezil inhibits acetylcholinesterase", "evidence_ids": ["e1"] }],
        "sources": [
            {
                "id": "e1",
                "tool_name": "uniprot-get_entry",
                "tool_call_id": "call_1",
                "server": "uniprot",
                "arguments": { "accession": "P22303" },
                "excerpt": "Acetylcholinesterase…",
                "success": true
            }
        ],
        "cited_ids": ["e1"]
    }
}
```

| Field       | Meaning                                                                                                                       |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `segments`  | Pieces of the answer's text, each with the evidence that supports it.                                                         |
| `sources`   | Every tool result gathered for this answer, cited or not. `excerpt` is shortened, and the full text isn't sent to the client. |
| `cited_ids` | Ids from `sources` that the answer actually cites.                                                                            |

The client matches `link` to the message with that same `link` and stores this as its `provenance`, which the answer's Markdown uses to show citations. A `PROVENANCE` with no `link`, or with no matching message, is dropped.

### `MESSAGE_DEFER`

Reports the server's id for a message the client just sent. It is sent for each stored inbound message, which in practice means `TEXT` and `FORM_RESPONSE`.

```json
{
    "type": "MESSAGE_DEFER",
    "content": {
        "defer": "<client id>",
        "id": "<server id>"
    }
}
```

A client should find the local message whose `id` equals `content.defer` and change its `id` to `content.id`, without adding a message. **The current client reads these two fields the wrong way round**, see [Known gaps](#10-known-gaps).

### `CLIENT_TOOL`

Asks the client to run a tool. It isn't stored. The agent's turn stops here and waits for a `TOOL_CALL` before continuing.

```json
{
    "type": "CLIENT_TOOL",
    "content": {
        "platform": "brainlife",
        "tool": "ui_add_panel",
        "arguments": {
            "id": "targets",
            "type": "TEXT",
            "title": "Protein targets",
            "content": "| Target | Ki |\n| --- | --- |\n| AChE | 6.7 |"
        }
    }
}
```

The client's `IClientTool` type also has `tool_call_id`, which it echoes in its reply, but the backend doesn't currently send one or use it. It resumes the waiting turn by session. See [section 7](#7-client-tools) for the tools.

### `TOOL_CALL`

The client's reply to a `CLIENT_TOOL`. It isn't stored, so it is the right way to pass a credential.

```json
{
    "type": "TOOL_CALL",
    "content": {
        "tool": "noop",
        "arguments": { "success": "true" },
        "tool_call_id": null
    }
}
```

`tool_call_id` is `null` or left out entirely, because the backend doesn't send one to echo. The server runs the named tool, then resumes the turn that was waiting. Panel tools reply with `noop`, which only acknowledges. A `TOOL_CALL` while no turn is waiting does nothing if it's an acknowledgement like `noop`, and otherwise starts a new query with the result. A missing `tool`, or `arguments` that aren't an object, gets an error back as a `TEXT` message.

### `TASK_STATUS`

Progress of a long-running job. It is sent each time the poller checks the job, and isn't stored. To restore the list, read `pending_jobs` from `GET /sessions/{id}`.

```json
{
    "type": "TASK_STATUS",
    "author": "SYSTEM",
    "ephemeral": true,
    "content": {
        "job_id": "job-1",
        "label": "Whole Brain Tractography",
        "tool_name": "brainlife-submit",
        "kind": "job",
        "status": "pending",
        "check_attempts": 2,
        "status_text": "Staging input data (2/5)"
    }
}
```

| Field               | Meaning                                                                            |
| ------------------- | ---------------------------------------------------------------------------------- |
| `job_id`            | Identifies the job. A later frame with the same `job_id` replaces the earlier one. |
| `label`             | Name to show.                                                                      |
| `tool_name`, `kind` | What started the job.                                                              |
| `status`            | `pending`, `completed`, `failed`, or `cancelled`.                                  |
| `check_attempts`    | How many times the poller has checked.                                             |
| `status_text`       | Optional progress text from the tool. The client doesn't show it yet.              |
| `error`             | Optional failure reason. The client shows it only when `status` is `failed`.       |

In the client, a running task offers Cancel and a finished one offers Dismiss. Dismiss only changes local state, and a dismissed job comes back the next time the session is loaded.

### `CONTEXT`

Saved state for an agent tool server, such as an authentication token set through a tool. The server stores it and removes it when a session is read. It's also forwarded over the socket, where the client logs it as unknown and ignores it. Its `content` is not meant for display, so don't surface it.

```json
{ "type": "CONTEXT", "content": { "platform": "<server name>", "data": {} } }
```

### `JOB_RESULT`

Internal, from the poller to the agent, sent through the `input` exchange. It never reaches clients as a live frame. It is stored so a job's outcome survives a reload, so it does appear in loaded `history`, where the client renders nothing for it. The agent responds to it by continuing the conversation, normally with new `TEXT`.

```json
{
    "type": "JOB_RESULT",
    "author": "42",
    "content": {
        "job_id": "job-1",
        "status": "completed",
        "result": { "content": [{ "type": "text", "text": "…" }], "isError": false }
    }
}
```

### `PING` and `PONG`

Send `{"message":{"type":"PING"}}` to get `{"message":{"type":"PONG"}}` back. No `sessionId` is needed. The current client doesn't use these, and would log a `PONG` as unknown.

### `PLOT`

An inline chart. **The current backend doesn't emit this type.** The client keeps support for it, and agents normally show plots through a `ui_add_panel` tool call instead.

```json
{
    "type": "PLOT",
    "author": "AGENT",
    "content": {
        "type": "BAR",
        "title": "Binding affinity",
        "xLabel": "Target",
        "yLabel": "pKi",
        "data": [
            { "x": "AChE", "y": 8.17 },
            { "x": "BChE", "y": 5.13 }
        ]
    }
}
```

`type` is `LINE` or `BAR`, and any other value draws bars. `data` is required: without a list, the client renders nothing. `title`, `xLabel`, and `yLabel` are optional.

### `PLAN` and `VISUALIZATION`

**The current backend emits neither.** The client shows them when they appear in a loaded history, as in older sessions and recordings, but ignores them on the live socket.

```json
{
    "type": "PLAN",
    "content": {
        "steps": [
            { "label": "Look up pharmacology", "calls": [{ "server": "drugbank", "tool": "get_drug", "args": {} }] }
        ],
        "doneCount": 1,
        "currentStepCalls": 1,
        "status": "Querying target databases",
        "complete": false
    }
}
```

```json
{ "type": "VISUALIZATION", "content": { "url": "https://neuroglancer.example/#!…" } }
```

`doneCount` is how many steps have finished, and `currentStepCalls` is how many calls of the current step to show. A `VISUALIZATION` URL must be `https`, or nothing is embedded.

### Other types you may see mentioned

`ENTITY` and the `EZGOV_*` types appear in older documentation. No code in the current backend emits them, though it still reads `ENTITY` from a session's stored history. This client doesn't handle them.

## 7. Client tools

### Advertised tools

The client sends these in `CLIENT_CAPABILITIES`. The exact text the agent sees is in `useAssistant.consts.ts`.

| Tool               | Arguments                                      | Effect                                                                         |
| ------------------ | ---------------------------------------------- | ------------------------------------------------------------------------------ |
| `ui_add_panel`     | `id`, `type`, `title?`, `content`, `metadata?` | Adds a panel, or replaces the one with that `id`.                              |
| `ui_update_panel`  | `id`, `title?`, `content?`                     | Changes a panel's title or content.                                            |
| `ui_remove_panel`  | `id`                                           | Removes a panel.                                                               |
| `ui_clear_panels`  | none                                           | Removes all panels.                                                            |
| `ui_open_project`  | `projectId`, `tab?`                            | Shows a project page in the navigator panel.                                   |
| `ui_open_dataset`  | `projectId`, `datasetId?`                      | Shows a project's data, with a dataset's details on top if `datasetId` is set. |
| `ui_open_pipeline` | `projectId`                                    | Shows a project's pipeline builder.                                            |

### Panels

Panel `content` depends on `type`:

| `type`          | `content`                                                               | Who can create it                    |
| --------------- | ----------------------------------------------------------------------- | ------------------------------------ |
| `TEXT`          | Markdown string                                                         | Agent                                |
| `PLOT`          | `{ type: "LINE" \| "BAR", data: [{ x, y }], title?, xLabel?, yLabel? }` | Agent                                |
| `VISUALIZATION` | `{ url }`                                                               | Agent                                |
| `ROUTE`         | `{ route }`                                                             | Only the client, through `ui_open_*` |
| `REASONING`     | `{ steps, complete }`                                                   | Only the client, from Open details   |

The agent's tool arguments may arrive with an object as a JSON string, or as a simple Python `repr`. For non-`TEXT` panels, the client parses a string starting with `{`. If that fails, the string stays as it is and the panel's body renders empty.

### What the client checks

Tool arguments ultimately come from an LLM, and they end up on a public share page too, so the client treats them as untrusted:

-   **Route panels:** `ui_add_panel` with `type: "ROUTE"` is ignored, and `ui_update_panel` can't change one. Routes come only from `ui_open_*`.
-   **Navigation ids:** `projectId` and `datasetId` must be 24-character hex ids. A bad `projectId` changes nothing, and a bad `datasetId` is left out of the route.
-   **Project tabs:** `tab` must be one of `overview`, `data`, `processing`, `processing/pipeline`, or `processing/processes`. Anything else opens `overview`.
-   **Iframes:** a `VISUALIZATION` URL must be `https`, in panels and inline. Otherwise nothing is embedded.
-   **Malformed content:** a `PLOT` without a `data` list, or a `TEXT` panel whose content isn't a string, renders nothing rather than raising an error.

### Acknowledgements

Panel tools always reply with this `TOOL_CALL`, with `tool_call_id` echoing the request's value if any:

```json
{ "tool": "noop", "arguments": { "success": "true" }, "tool_call_id": null }
```

A `ui_open_*` call with a bad `projectId` reports the failure, so the agent can try again rather than describe a panel nobody sees:

```json
{
    "tool": "noop",
    "arguments": { "success": "false", "error": "Invalid arguments: a valid projectId is required." },
    "tool_call_id": null
}
```

### Credential tools

These aren't advertised, but the client responds to them:

| `platform`  | `tool`                  | Client behavior                                                                                                |
| ----------- | ----------------------- | -------------------------------------------------------------------------------------------------------------- |
| `brainlife` | `get_client_credential` | Replies with `TOOL_CALL` `brainlife-set_token`, arguments `{ token: <JWT> }`. Does nothing if there is no JWT. |
| `dandi`     | `get_client_credential` | With a saved token, replies with `TOOL_CALL` `dandi-set_token`. Otherwise shows a form asking for one.         |
| any         | `set_dandi_token`       | Shows a form asking for a DANDI API token.                                                                     |

The DANDI form is created by the client, with `secret: true` and a `clientTool` value on the form. Submitting sends a `TOOL_CALL` instead of a `FORM_RESPONSE`, so the token never enters the stored history. The client saves it in `localStorage` as `dandi_token`, whichever way it is sent.

```json
{
    "type": "TOOL_CALL",
    "content": {
        "tool": "set_dandi_token",
        "arguments": { "token": "<token>" },
        "tool_call_id": null
    }
}
```

### Unknown tools

The client ignores a `CLIENT_TOOL` it doesn't recognize and sends no reply, and because the agent's turn is waiting for one, the conversation stalls. The same happens for `brainlife` `get_client_credential` when there is no JWT. Only ask for tools the client advertises, or those listed above.

## 8. End-to-end flows

### First message of a new chat

The session is created lazily, so opening `/skai` makes no conversation requests beyond listing sessions.

```text
Client                                       Server
  |  (user sends text, shown locally, queued)   |
  |  POST /sessions {}                          |
  |-------------------------------------------->|
  |  { session: { id, history: [] } }           |
  |<--------------------------------------------|
  |  GET /ticket                                |
  |-------------------------------------------->|
  |  { ticket }                                 |
  |<--------------------------------------------|
  |  URL becomes /skai/<id>                     |
  |  open /ws?ticket=…                          |
  |============================================>|
  |  SUBSCRIBE, CLIENT_CAPABILITIES             |
  |============================================>|
  |  TEXT (from the queue)                      |
  |============================================>|
  |  MESSAGE_DEFER                              |
  |<============================================|
  |  REASONING_STEP planning, thought, ...      |
  |<============================================|
  |  REASONING_STEP final_answer                |
  |<============================================|
  |  TEXT, with link if there are citations     |
  |<============================================|
  |  PROVENANCE, with the same link             |
  |<============================================|
```

### Reopening a session

The client loads history over HTTP, then connects so that new frames can arrive. This happens from the conversation list, or when the URL names a session on load or through back and forward.

```text
GET /sessions/<id>      history, pending_jobs
GET /ticket             ticket
open /ws?ticket=…
SUBSCRIBE, CLIENT_CAPABILITIES
```

### A client tool

The agent's turn stops after sending `CLIENT_TOOL` and resumes on the reply.

```text
Agent → client    REASONING_STEP  phase=action  tool_name=ui_add_panel  tool_arguments={...}
Agent → client    REASONING_STEP  phase=observation  tool_name=ui_add_panel
Agent → client    CLIENT_TOOL     tool=ui_add_panel  arguments={...}
Client            (panel appears)
Client → agent    TOOL_CALL       tool=noop  arguments={ success: "true" }
Agent → client    REASONING_STEP  ...
Agent → client    TEXT            "See [the table](panel://targets)."
```

### A form

```text
Agent → client    FORM            id=F1  content={ fields: [...] }
Client            (input blocked, form shown)
Client → agent    FORM_RESPONSE   content={ reference: F1, responses: [...] }
Client            (form closed locally, answers shown as a reply)
Agent → client    MESSAGE_DEFER
Agent → client    REASONING_STEP  ...
Agent → client    TEXT            "Using AAL..."
```

Loading this session later returns `F1` with `content.response` set, and no separate `FORM_RESPONSE`.

### A long-running job

Starting a job doesn't suspend the agent: it can finish its answer while the job runs.

```text
Agent → client    REASONING_STEP  phase=action  ...
Agent → client    TEXT            "Started the job. I'll report back."
Poller → client   TASK_STATUS     status=pending  check_attempts=1
Poller → client   TASK_STATUS     status=pending  check_attempts=2
Poller → client   TASK_STATUS     status=completed
Poller → agent    JOB_RESULT      (internal)
Agent → client    REASONING_STEP  ...
Agent → client    TEXT            "Here are the results."
```

If the user presses Cancel, the client calls `DELETE /sessions/<id>/jobs/<jobId>` and marks the task cancelled when that succeeds.

### Sharing

```text
Owner             POST /sessions/<id>/share         { share_token }
Owner             copies <origin>/skai/shared/<share_token>
Anyone            GET /shared/<share_token>         { session: { history, ... } }
```

The share page never opens a socket. It groups reasoning and rebuilds panels from `history` exactly as a reopened chat does, and its actions are limited to local ones: opening details and closing panels. It offers no feedback.

## 9. Client state

`useAssistant` holds the conversation state and `AssistantContext` provides it to components.

| State              | Contents                                                           | Changed by                                                  |
| ------------------ | ------------------------------------------------------------------ | ----------------------------------------------------------- |
| `messages`         | Displayed messages, with reasoning grouped and provenance attached | Socket frames, local sends, session loads                   |
| `panels`           | Side panels                                                        | `CLIENT_TOOL`, session loads, closing a panel, Open details |
| `taskStatuses`     | Jobs                                                               | `TASK_STATUS`, `pending_jobs`, Cancel, Dismiss              |
| `pendingMessages`  | Outgoing messages waiting for an open socket                       | `sendMessage`, emptied on open                              |
| `pendingToolCalls` | `TOOL_CALL` replies about to be sent                               | Client tool handling                                        |

`useChatComposer` decides what the input may send: it holds the draft, finds the open form, and sends a prompt passed in from another page once only.

### Rebuilding panels

Panels aren't stored as such, and `CLIENT_TOOL` isn't persisted. On load, `replayPanels` applies the panel tool from each stored `ACTION` step, in order, which means:

-   `OBSERVATION` steps are skipped. They repeat the tool name, with no arguments.
-   Nothing is sent to the agent, and no tool runs again.
-   The same checks apply as for live calls.
-   Panels the user closed come back, because closing is local only.
-   Reasoning detail panels aren't restored.

### The waiting indicator

The client shows a spinner when the last message is not from the agent, or is an answered form. It has no timeout. It stops when the next agent message arrives, so a stalled turn looks like an endless wait.

## 10. Known gaps

Places where the behavior is incomplete or the two sides disagree. These are current facts rather than design decisions.

| Area                            | What happens                                                                                                                                                                                                                               | Effect                                                                                                                                                                         |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `MESSAGE_DEFER` fields          | The server sends `{ defer: <client id>, id: <server id> }`. `applyMessageDefer` looks for a message whose id equals `content.id` and renames it to `content.defer`, so it never matches. The client's specs use the same reversed reading. | A user's message keeps its client id locally until the session reloads. Nothing depends on that id today, so it's harmless for now, but feedback on a user message would fail. |
| Reconnecting                    | The client doesn't reconnect after a socket closes.                                                                                                                                                                                        | Messages queue silently, and live updates stop until another session is loaded.                                                                                                |
| Unknown client tools            | No reply is sent.                                                                                                                                                                                                                          | The agent's turn waits indefinitely.                                                                                                                                           |
| `tool_call_id`                  | The client supports it, but the backend neither sends nor reads it.                                                                                                                                                                        | Replies are matched by session, so overlapping tool calls can't be told apart.                                                                                                 |
| Share links                     | Every `POST …/share` creates a new token, and the client calls it on each press.                                                                                                                                                           | Pressing Share again breaks links already handed out. The client has no way to revoke a link, although the API does.                                                           |
| `status_text`                   | Sent in `TASK_STATUS`, but missing from `ITaskStatus` and not displayed.                                                                                                                                                                   | Job progress text isn't shown.                                                                                                                                                 |
| `pending_jobs`                  | Includes finished jobs, and dismissing is local.                                                                                                                                                                                           | Dismissed tasks reappear on reload.                                                                                                                                            |
| Deleted sessions                | `GET /sessions/{id}` and `SUBSCRIBE` don't check `deleted_at`.                                                                                                                                                                             | A deleted session can still be opened by its URL.                                                                                                                              |
| Live `PLAN` and `VISUALIZATION` | Shown from history but ignored on the socket.                                                                                                                                                                                              | No effect today, since the backend doesn't emit them.                                                                                                                          |
| Panels on reload                | Closing a panel isn't saved.                                                                                                                                                                                                               | Closed panels return, and a session with many panels loads them all at once.                                                                                                   |

## 11. Changing the protocol

### Adding a message type

1. Add it to `EMessageType` and add its content type in `AssistantContext.types.ts`.
2. Handle it in `handleOnMessage` in `useAssistant.ts`, with the state change as a plain function in `useAssistant.helpers.ts`.
3. If it can be stored, handle it in `aggregateReasoningHistory` and render it in `BaseMessage`. Any non-reasoning message ends a reasoning group, so decide whether yours should.
4. On the backend, decide whether it's stored. `Agent.ingest` stores everything except `CONTEXT` and `CLIENT_TOOL`, so an ephemeral type needs an explicit exception or a separate publish path, as `TASK_STATUS` has.
5. Update this document.

### Adding a client tool

1. Add its description to `CLIENT_TOOLS` in `useAssistant.consts.ts`, and to `PANEL_TOOLS` if it changes panels.
2. Add the behavior to `applyPanelTool` or `PLATFORM_TOOLS` in `useAssistant.helpers.ts`. Treat every argument as untrusted, and make sure it always replies.
3. A tool that changes panels is replayed from history on load and on the public share page, so it must be safe to run there with no user action.

### Tests

| Spec                                             | Covers                                                   |
| ------------------------------------------------ | -------------------------------------------------------- |
| `hooks/useAssistant.spec.tsx`                    | Session lifecycle, socket frames, client tools, requests |
| `hooks/useAssistant.helpers.spec.ts`             | State transitions, panel replay, tool arguments          |
| `Assistant.spec.tsx`                             | Sending, form gating, handing over a prompt, sharing     |
| `SharedConversation.spec.tsx`                    | The public share page                                    |
| `src/domains/assistant/assistantQueries.spec.ts` | Read requests                                            |
| `Assistant.replay.spec.tsx`                      | Replays recorded sessions from `demo/` through the page  |

Recordings in `src/features/Assistant/demo/` are real sessions, useful as examples of what the backend actually sends. They store grouped `REASONING` messages rather than the `REASONING_STEP`s the server stores.
