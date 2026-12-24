export const PANEL_TOOLS = new Set([
    'ui_add_panel',
    'ui_update_panel',
    'ui_remove_panel',
    'ui_clear_panels',
    'ui_open_project',
    'ui_open_dataset',
    'ui_open_pipeline',
    'ui_open_app',
]);

export const PROJECT_TABS = new Set(['overview', 'data', 'processing', 'processing/pipeline', 'processing/processes']);

export const NAVIGATOR_PANEL_ID = 'navigator';
export const APP_PANEL_ID = 'app';

// Dedicated apps SKAI can open full-size beside the chat (ui_open_app). The page only shows an address
// that starts with the app's prefix; an app whose VITE_ variable is unset is left out.
export interface IIntegration {
    id: string;
    title: string;
    prefix: string;
    startUrl: string;
}

const TRACTSEXPLORER_URL = import.meta.env.VITE_INTEGRATION_TRACTSEXPLORER_URL;

export const INTEGRATIONS: IIntegration[] = [
    ...(TRACTSEXPLORER_URL
        ? [
              {
                  id: 'tractsexplorer',
                  title: 'TractsExplorer',
                  prefix: TRACTSEXPLORER_URL,
                  startUrl: `${TRACTSEXPLORER_URL}explorer.html?embed=1`,
              },
          ]
        : []),
];

export const DANDI_TOKEN_TOOL = 'set_dandi_token';
export const DANDI_TOKEN_TOOLS = new Set([DANDI_TOKEN_TOOL, 'dandi-set_token']);

// What this client tells the agent it can do, sent on CLIENT_CAPABILITIES when the socket opens
export const CLIENT_TOOLS = [
    {
        name: 'ui_add_panel',
        description: 'Add or replace a panel in the browser UI. Use this to display content alongside the chat.',
        arguments: {
            id: {
                type: 'string',
                description: 'Unique panel identifier. Reusing an existing ID replaces that panel.',
            },
            type: {
                type: 'string',
                enum: ['PLOT', 'VISUALIZATION', 'TEXT'],
                description: 'Panel content type.',
            },
            title: { type: 'string', description: '(optional) Panel header title.' },
            content: {
                type: 'object',
                description:
                    'Panel content. For PLOT: { type: "LINE"|"BAR", data: [{x, y}], title?, xLabel?, yLabel? }. For VISUALIZATION: { url: string }. For TEXT: markdown string.',
            },
            metadata: {
                type: 'object',
                description:
                    '(optional) Additional metadata for the panel. Used by the assistant to understand the panel context.',
            },
        },
    },
    {
        name: 'ui_update_panel',
        description: 'Update the title or content of an existing panel.',
        arguments: {
            id: { type: 'string', description: 'ID of the panel to update.' },
            title: { type: 'string', description: '(optional) New title.' },
            content: {
                type: 'object',
                description:
                    '(optional) Panel content. For PLOT: { type: "LINE"|"BAR", data: [{x, y}], title?, xLabel?, yLabel? }. For VISUALIZATION: { url: string }. For TEXT: markdown string.',
            },
        },
    },
    {
        name: 'ui_remove_panel',
        description: 'Remove a specific panel from the browser UI.',
        arguments: {
            id: { type: 'string', description: 'ID of the panel to remove.' },
        },
    },
    {
        name: 'ui_clear_panels',
        description: 'Remove all panels from the browser UI.',
        arguments: {},
    },
    {
        name: 'ui_open_project',
        description:
            'Open a project page in the app navigator panel beside the chat, so the user can see it. Repeat calls navigate the same panel.',
        arguments: {
            projectId: { type: 'string', description: 'Project ID.' },
            tab: {
                type: 'string',
                enum: ['overview', 'data', 'processing', 'processing/pipeline', 'processing/processes'],
                description: '(optional) Project section to open. Defaults to overview.',
            },
        },
    },
    {
        name: 'ui_open_dataset',
        description:
            "Open a project's data browser in the navigator panel. Pass datasetId to open that dataset's detail modal on top of it.",
        arguments: {
            projectId: {
                type: 'string',
                description: 'Project ID that owns the datasets.',
            },
            datasetId: {
                type: 'string',
                description: 'Dataset ID to open its detail modal.',
            },
        },
    },
    {
        name: 'ui_open_pipeline',
        description: "Open a project's pipeline builder in the navigator panel.",
        arguments: {
            projectId: { type: 'string', description: 'Project ID.' },
        },
    },
    ...(INTEGRATIONS.length
        ? [
              {
                  name: 'ui_open_app',
                  description:
                      "Open a dedicated app full-size beside the chat, replacing the chat's panels as the main view. `url` must be one the app's own tools returned (for TractsExplorer, a panel_url); never write an app address yourself. Omit `url` to open the app's start page. Repeat calls move the same app.",
                  arguments: {
                      app: {
                          type: 'string',
                          enum: INTEGRATIONS.map((integration) => integration.id),
                          description: 'Which app to open.',
                      },
                      url: {
                          type: 'string',
                          description: "(optional) An address the app's own tools returned.",
                      },
                  },
              },
          ]
        : []),
];
