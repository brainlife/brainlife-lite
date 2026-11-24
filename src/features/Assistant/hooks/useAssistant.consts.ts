export const PANEL_TOOLS = new Set([
    'ui_add_panel',
    'ui_update_panel',
    'ui_remove_panel',
    'ui_clear_panels',
    'ui_open_project',
    'ui_open_dataset',
    'ui_open_pipeline',
]);

export const PROJECT_TABS = new Set(['overview', 'data', 'processing', 'processing/pipeline', 'processing/processes']);

export const NAVIGATOR_PANEL_ID = 'navigator';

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
];
