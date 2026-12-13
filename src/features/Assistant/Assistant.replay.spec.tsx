import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import { SnackbarProvider } from 'notistack';
import { useState } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AppRoutesContext } from '@/app/AppRoutesContext';
import Assistant from './Assistant';
import { ReadOnlyAssistantProvider } from '@/domains/assistant/AssistantContext';
import {
    EMessageType,
    EReactPhase,
    IClientTool,
    IMessage,
    IPanel,
    IPlanMessageContent,
    IReasoningMessageContent,
    ITaskStatus,
} from '@/domains/assistant/Assistant.model';
import { IReplayApi, replaySession } from './demo';
// any downloaded skai-session-*.json drops in here — assertions derive from its content
import demoSessionJson from './demo/default.json';
import tractographySessionJson from './demo/skai-session-tractography.json';

// plotly can't render in jsdom (and crashes at import time); the point here is the
// conversation flow, so stub the chart.
vi.mock('@/ui/Plotly', () => ({
    default: () => <div data-testid="plot" />,
}));

// ROUTE panels render the routes App provides; the real ones drag the whole app into jsdom (see
// NavigatorPanel.spec), so provide a stub instead.
const stubRoutes = (
    <Routes>
        <Route path="/projects/:projectId/overview" element={<div>project-page-ok</div>} />
        <Route path="*" element={<div>route-fallback</div>} />
    </Routes>
);

const session = demoSessionJson as unknown as { history: IMessage[]; panels?: IPanel[] };
const history = session.history;

// a plain word of the markdown that must survive rendering (longest = most distinctive)
const fragmentOf = (md: string) =>
    md
        .split(/\s+/)
        .filter((w) => /^[A-Za-z]{4,}$/.test(w))
        .sort((a, b) => b.length - a.length)[0];

// panels arrive via CLIENT_TOOL messages or ui_add_panel actions inside reasoning steps
const expectedPanelTitles = new Set<string>();
for (const m of history) {
    const clientTool = m.content as IClientTool;
    if (m.type === EMessageType.CLIENT_TOOL && clientTool.tool === 'ui_add_panel' && clientTool.arguments?.title) {
        expectedPanelTitles.add(clientTool.arguments.title as string);
    }
    if (m.type === EMessageType.REASONING) {
        for (const s of (m.content as IReasoningMessageContent).steps ?? []) {
            if (s.phase === EReactPhase.ACTION && s.tool_name === 'ui_add_panel' && s.tool_arguments?.title) {
                expectedPanelTitles.add(String(s.tool_arguments.title));
            }
        }
    }
}

const queryClient = new QueryClient(); // SessionModal's hooks need it; nothing ever fetches
const api: { current: IReplayApi | null } = { current: null };

// The whole Assistant page against the read-only context — no websocket, no HTTP.
// State lives here and is mutated only through the replay api, exactly as
// ReplayConversation does on /skai/replay.
function Harness() {
    const [messages, setMessages] = useState<IMessage[]>([]);
    const [panels, setPanels] = useState<IPanel[]>([]);
    const [taskStatuses, setTaskStatuses] = useState<ITaskStatus[]>([]);
    api.current = {
        injectMessage: (m) => setMessages((prev) => [...prev, m]),
        updateMessage: (id, patch) => setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m))),
        addPanel: (panel) => setPanels((prev) => [...prev.filter((p) => p.id !== panel.id), panel]),
        removePanel: (id) => setPanels((prev) => prev.filter((p) => p.id !== id)),
        setTaskStatus: (status) =>
            setTaskStatuses((prev) => {
                const i = prev.findIndex((t) => t.job_id === status.job_id);
                return i >= 0 ? prev.map((t, j) => (j === i ? status : t)) : [...prev, status];
            }),
    };
    return (
        <QueryClientProvider client={queryClient}>
            <SnackbarProvider>
                <MemoryRouter>
                    <AppRoutesContext.Provider value={stubRoutes}>
                        <ReadOnlyAssistantProvider overrides={{ messages, panels, taskStatuses }}>
                            <Assistant />
                        </ReadOnlyAssistantProvider>
                    </AppRoutesContext.Provider>
                </MemoryRouter>
            </SnackbarProvider>
        </QueryClientProvider>
    );
}

beforeAll(() => {
    // jsdom has no scrollIntoView (Assistant auto-scrolls to the newest message)
    Element.prototype.scrollIntoView = vi.fn();
});

describe('Assistant session replay', () => {
    it('replays the downloaded session end to end without a backend', async () => {
        render(<Harness />);
        expect(screen.getByText(/Explore/)).toBeInTheDocument(); // empty state

        await act(() => replaySession(history, api.current!, { pace: 0, panels: session.panels }));

        for (const message of history) {
            if (message.type === EMessageType.TEXT && message.author !== 'AGENT') {
                expect(screen.getByText(message.content as string)).toBeInTheDocument();
            } else if (message.type === EMessageType.TEXT) {
                // agent markdown renders across elements; match a distinctive plain word
                const fragment = fragmentOf(String(message.content));
                if (fragment) expect(screen.getAllByText(new RegExp(fragment)).length).toBeGreaterThan(0);
            } else if (message.type === EMessageType.PLAN) {
                for (const step of (message.content as IPlanMessageContent).steps) {
                    expect(screen.getAllByText(step.label).length).toBeGreaterThan(0);
                }
            }
        }
        for (const title of expectedPanelTitles) {
            expect(screen.getAllByText(title).length).toBeGreaterThan(0);
        }
    });

    it('replays the tractography demo: opens the project panel and tracks both tasks', async () => {
        const tractography = tractographySessionJson as unknown as { history: IMessage[]; panels?: IPanel[] };
        render(<Harness />);

        await act(() => replaySession(tractography.history, api.current!, { pace: 0, panels: tractography.panels }));

        // ui_open_project reasoning action → ROUTE panel rendering the project page
        expect(screen.getByText('project-page-ok')).toBeInTheDocument();
        // both submitted tasks progressed through the task bar and ended completed
        expect(screen.getAllByText('completed')).toHaveLength(2);
        expect(screen.getAllByText('Whole Brain Tractography').length).toBeGreaterThan(0);
        expect(screen.getAllByText('Connectivity Matrix Computation').length).toBeGreaterThan(0);
    });
});
