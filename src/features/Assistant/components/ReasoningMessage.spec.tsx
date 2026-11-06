import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { ReadOnlyAssistantProvider } from '../contexts/AssistantContext';
import { EMessageType, EReactPhase, IMessage, IPanel, IReasoningStep } from '../contexts/AssistantContext.types';
import ReasoningMessage from './ReasoningMessage';

const step = (id: string, extra: Partial<IReasoningStep> = {}): IReasoningStep => ({
    id,
    phase: EReactPhase.THOUGHT,
    content: `content of ${id}`,
    tool_name: null,
    tool_arguments: null,
    tool_result: null,
    considered_tools: null,
    iteration: 1,
    start_time: 0,
    elapsed_time: 0,
    ...extra,
});

const message = (steps: IReasoningStep[], complete: boolean): IMessage => ({
    id: 'm1',
    type: EMessageType.REASONING,
    author: 'AGENT',
    content: { steps, complete },
    sentAt: new Date(),
});

function renderMessage(steps: IReasoningStep[], complete: boolean, panels: IPanel[] = []) {
    const addPanel = vi.fn();
    const focusPanel = vi.fn();
    const element = (latest: IReasoningStep[]) => (
        <ReadOnlyAssistantProvider overrides={{ addPanel, focusPanel, panels }}>
            <ReasoningMessage message={message(latest, complete)} />
        </ReadOnlyAssistantProvider>
    );
    return { addPanel, focusPanel, element, ...render(element(steps)) };
}

const stepRow = (text: string) => within(screen.getByText(text).closest('li')!);
const openPanel = { id: 'reasoning-m1', type: 'REASONING', title: 'Reasoning details' } as IPanel;

describe('ReasoningMessage progress', () => {
    it('spins on the latest step while thinking and names its phase', () => {
        renderMessage([step('a'), step('b', { phase: EReactPhase.OBSERVATION })], false);

        expect(screen.getByRole('button', { name: 'Thinking' })).toBeDisabled();
        expect(stepRow('content of a').queryByRole('progressbar')).not.toBeInTheDocument();
        expect(stepRow('content of b').getByRole('progressbar')).toBeInTheDocument();
        expect(screen.getByText('Observation…')).toBeVisible();
    });

    it('shows nothing in progress once complete', () => {
        renderMessage([step('a'), step('b')], true);

        expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
        expect(screen.queryByText(/…$/)).not.toBeInTheDocument();
    });

    it('collapses when complete, and opens and closes on click', async () => {
        renderMessage([step('a'), step('b')], true);
        const header = screen.getByRole('button', { name: 'Reasoning · 2 steps' });
        expect(screen.getByText('content of a')).not.toBeVisible();

        fireEvent.click(header);
        expect(screen.getByText('content of a')).toBeVisible();

        fireEvent.click(header);
        await waitFor(() => expect(screen.getByText('content of a')).not.toBeVisible());
    });

    it('counts a single step in the singular', () => {
        renderMessage([step('a')], true);
        expect(screen.getByRole('button', { name: 'Reasoning · 1 step' })).toBeInTheDocument();
    });
});

describe('ReasoningMessage step lines', () => {
    it('shows the tool of an action rather than its text', () => {
        renderMessage([step('a', { phase: EReactPhase.ACTION, tool_name: 'uniprot-get_entry' })], false);

        expect(screen.getByText('uniprot-get_entry')).toBeInTheDocument();
        expect(screen.queryByText('content of a')).not.toBeInTheDocument();
    });

    it('falls back to the text of an action without a tool', () => {
        renderMessage([step('a', { phase: EReactPhase.ACTION })], false);
        expect(screen.getByText('content of a')).toBeInTheDocument();
    });

    it('keeps text of exactly 120 characters whole', () => {
        const text = 'x'.repeat(120);
        renderMessage([step('a', { content: text })], false);
        expect(screen.getByText(text)).toBeInTheDocument();
    });

    it('cuts longer text at 120 characters', () => {
        renderMessage([step('a', { content: 'x'.repeat(121) })], false);
        expect(screen.getByText(`${'x'.repeat(119)}…`)).toBeInTheDocument();
    });

    it('labels a phase this client does not know by its name', () => {
        renderMessage([step('a', { phase: 'reflection' as EReactPhase })], false);

        expect(screen.getByText('reflection')).toBeInTheDocument();
        expect(screen.getByText('reflection…')).toBeInTheDocument();
    });
});

describe('ReasoningMessage details panel', () => {
    const steps = [step('a'), step('b')];

    it('adds the panel and brings it into view', () => {
        const { addPanel, focusPanel } = renderMessage(steps, true);

        fireEvent.click(screen.getByRole('button', { name: 'Open details' }));

        expect(addPanel.mock.calls).toEqual([
            [{ id: 'reasoning-m1', type: 'REASONING', title: 'Reasoning details', content: { steps, complete: true } }],
        ]);
        expect(focusPanel.mock.calls).toEqual([['reasoning-m1']]);
    });

    it('leaves the panels alone until asked', () => {
        const { addPanel, focusPanel } = renderMessage(steps, false);

        expect(addPanel).not.toHaveBeenCalled();
        expect(focusPanel).not.toHaveBeenCalled();
    });

    it('offers to view a panel that is already open', () => {
        renderMessage(steps, false, [openPanel]);
        expect(screen.getByRole('button', { name: 'View details' })).toBeInTheDocument();
    });

    it('keeps an open panel up to date as steps arrive', () => {
        const { addPanel, element, rerender } = renderMessage(steps, false, [openPanel]);
        addPanel.mockClear();

        const latest = [...steps, step('c')];
        rerender(element(latest));

        expect(addPanel.mock.calls).toEqual([
            [
                {
                    id: 'reasoning-m1',
                    type: 'REASONING',
                    title: 'Reasoning details',
                    content: { steps: latest, complete: false },
                },
            ],
        ]);
    });
});
