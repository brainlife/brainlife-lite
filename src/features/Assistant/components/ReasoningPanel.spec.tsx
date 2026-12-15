import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ReactFlowProps } from 'reactflow';
import { EReactPhase, IReasoningStep } from '@/domains/assistant/Assistant.model';
import ReasoningPanel from './ReasoningPanel';

// ReactFlow needs real layout to draw; a button per step node is enough to click through to the trace
vi.mock('reactflow', async (importOriginal) => ({
    ...(await importOriginal<typeof import('reactflow')>()),
    Background: () => null,
    default: ({ nodes = [], onNodeClick }: ReactFlowProps) =>
        nodes
            .filter((node) => node.type === 'stepNode')
            .map((node) => (
                <button key={node.id} onClick={(event) => onNodeClick?.(event, node)}>
                    {node.id}
                </button>
            )),
}));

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

const scrolledTo: string[] = [];

beforeAll(() => {
    Element.prototype.scrollIntoView = function (this: Element) {
        scrolledTo.push(this.id);
    };
});

beforeEach(() => {
    scrolledTo.length = 0;
});

const renderPanel = (steps: IReasoningStep[]) => render(<ReasoningPanel content={{ steps, complete: true }} />);

describe('ReasoningPanel', () => {
    it('leaves out the graph for a single step', () => {
        renderPanel([step('a')]);
        expect(screen.getByText('content of a')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Open graph full screen' })).not.toBeInTheDocument();
    });

    it('scrolls to the matching step when a graph node is clicked', () => {
        renderPanel([step('a'), step('b')]);

        fireEvent.click(screen.getByRole('button', { name: 'b' }));

        expect(scrolledTo).toEqual(['reasoning-step-b']);
    });

    it('waits for the full screen graph to close before scrolling to the clicked step', async () => {
        renderPanel([step('a'), step('b')]);

        fireEvent.click(screen.getByRole('button', { name: 'Open graph full screen' }));
        fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'b' }));

        // returning focus as the dialog closes would interrupt a scroll already under way
        expect(scrolledTo).toEqual([]);
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        expect(scrolledTo).toEqual(['reasoning-step-b']);
    });

    it('does not scroll when the full screen graph closes without a step clicked', async () => {
        renderPanel([step('a'), step('b')]);

        fireEvent.click(screen.getByRole('button', { name: 'Open graph full screen' }));
        fireEvent.click(screen.getByRole('button', { name: 'Close full screen graph' }));

        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        expect(scrolledTo).toEqual([]);
    });

    it('forgets the clicked step, so a later close does not scroll back to it', async () => {
        renderPanel([step('a'), step('b')]);

        fireEvent.click(screen.getByRole('button', { name: 'Open graph full screen' }));
        fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'b' }));
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

        fireEvent.click(screen.getByRole('button', { name: 'Open graph full screen' }));
        fireEvent.click(screen.getByRole('button', { name: 'Close full screen graph' }));
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

        expect(scrolledTo).toEqual(['reasoning-step-b']);
    });

    it('opens the LLM calls of a step', () => {
        const call = { messages: [{ role: 'user', content: 'asked' }], response: 'answered', error: 'failed' };
        renderPanel([step('a', { llm_calls: [call] as IReasoningStep['llm_calls'] })]);

        fireEvent.click(screen.getByText('1 LLM call'));

        const dialog = within(screen.getByRole('dialog'));
        expect(dialog.getByText('asked')).toBeInTheDocument();
        expect(dialog.getByText('answered')).toBeInTheDocument();
        expect(dialog.getByText('failed')).toBeInTheDocument();
    });

    it('details what a step did', () => {
        renderPanel([
            step('a', {
                phase: EReactPhase.ACTION,
                iteration: 2,
                elapsed_time: 1.5,
                tool_name: 'uniprot-get_entry',
                tool_arguments: { accession: 'P22303' },
                tool_result: { name: 'AChE' },
                considered_tools: [{ name: 'pubmed-search', reason: 'may cite it' }, { name: 'no-reason' }],
            } as Partial<IReasoningStep>),
        ]);

        expect(screen.getByText('#1 · iter 2')).toBeInTheDocument();
        expect(screen.getByText('1.50s')).toBeInTheDocument();
        expect(screen.getByText('uniprot-get_entry')).toBeInTheDocument();
        expect(screen.getByText(/"accession": "P22303"/)).toBeInTheDocument();
        expect(screen.getByText(/"name": "AChE"/)).toBeInTheDocument();
        expect(screen.getByText('pubmed-search')).toBeInTheDocument();
        expect(screen.getByText(/may cite it/)).toBeInTheDocument();
        expect(screen.getByText('no-reason')).toBeInTheDocument();
    });

    it('leaves out sections a step has no data for', () => {
        renderPanel([step('a', { tool_arguments: {} })]);

        ['Considered tools', 'Tool', 'Arguments', 'Result'].forEach((section) =>
            expect(screen.queryByText(section)).not.toBeInTheDocument()
        );
        expect(screen.queryByText(/LLM call/)).not.toBeInTheDocument();
    });

    it('says whether the trace is still running, and counts its steps', () => {
        const { rerender } = render(<ReasoningPanel content={{ steps: [step('a')], complete: false }} />);
        expect(screen.getByText('in progress')).toBeInTheDocument();
        expect(screen.getByText('1 step')).toBeInTheDocument();

        rerender(<ReasoningPanel content={{ steps: [step('a'), step('b')], complete: true }} />);
        expect(screen.getByText('complete')).toBeInTheDocument();
        expect(screen.getByText('2 steps')).toBeInTheDocument();
    });

    it('details every LLM call of a step', () => {
        const calls = [
            { messages: [{ role: 'user', content: { nested: 'question' } }], elapsed_time: 0.25 },
            { messages: [], tool_calls: [{ name: 'picked-tool' }] },
        ];
        renderPanel([step('a', { llm_calls: calls as unknown as IReasoningStep['llm_calls'] })]);

        fireEvent.click(screen.getByText('2 LLM calls'));

        const dialog = within(screen.getByRole('dialog'));
        expect(dialog.getByText('LLM calls (2)')).toBeInTheDocument();
        expect(dialog.getByText('Call #2')).toBeInTheDocument();
        expect(dialog.getByText('250ms')).toBeInTheDocument();
        expect(dialog.getByText(/"nested": "question"/)).toBeInTheDocument();
        expect(dialog.getByText(/"name": "picked-tool"/)).toBeInTheDocument();
        expect(dialog.queryByText('error')).not.toBeInTheDocument();
    });

    it('closes the LLM calls dialog', async () => {
        renderPanel([step('a', { llm_calls: [{ messages: [] }] as unknown as IReasoningStep['llm_calls'] })]);

        fireEvent.click(screen.getByText('1 LLM call'));
        fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Close' }));

        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });
});
