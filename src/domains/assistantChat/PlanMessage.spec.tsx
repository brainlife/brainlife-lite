import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { EMessageType, IMessage, IPlanMessageContent } from '@/domains/assistant/Assistant.model';
import PlanMessage from './PlanMessage';

const call = (tool: string, args?: Record<string, unknown>) => ({ server: 'uniprot', tool, args });

const steps = [
    { label: 'Look up', calls: [call('get_drug', { q: 'donepezil' }), call('get_label')] },
    { label: 'Identify', calls: [call('get_entry'), call('get_target')] },
    { label: 'Summarize', calls: [call('write_summary')] },
];

function renderPlan(content: Partial<IPlanMessageContent> = {}) {
    const message: IMessage = {
        id: 'plan',
        type: EMessageType.PLAN,
        author: 'AGENT',
        content: { steps, doneCount: 1, ...content },
        sentAt: new Date(),
    };
    return render(<PlanMessage message={message} />);
}

const stepRow = (label: string) => within(screen.getByText(label).closest('li')!);

describe('PlanMessage steps', () => {
    it('marks steps as done, in progress, or waiting', () => {
        renderPlan();

        expect(screen.getByText('Look up')).toHaveStyle({ textDecoration: 'line-through' });
        expect(stepRow('Look up').queryByRole('progressbar')).not.toBeInTheDocument();

        expect(screen.getByText('Identify')).not.toHaveStyle({ textDecoration: 'line-through' });
        expect(stepRow('Identify').getByRole('progressbar')).toBeInTheDocument();

        expect(screen.getByText('Summarize')).not.toHaveStyle({ textDecoration: 'line-through' });
        expect(stepRow('Summarize').queryByRole('progressbar')).not.toBeInTheDocument();
    });

    it('shows every call of a done step and none of a waiting one', () => {
        renderPlan();

        expect(screen.getByText('get_drug(q: "donepezil")')).toBeInTheDocument();
        expect(screen.getByText('get_label()')).toBeInTheDocument();
        expect(screen.queryByText('write_summary()')).not.toBeInTheDocument();
    });

    it('shows only the calls the current step has reached', () => {
        renderPlan({ currentStepCalls: 1 });

        expect(screen.getByText('get_entry()')).toBeInTheDocument();
        expect(screen.queryByText('get_target()')).not.toBeInTheDocument();
    });

    it('shows no calls of the current step before it reaches one', () => {
        renderPlan();

        expect(screen.queryByText('get_entry()')).not.toBeInTheDocument();
    });

    it('survives a call count past the end of the step', () => {
        renderPlan({ currentStepCalls: 9 });

        expect(screen.getByText('get_target()')).toBeInTheDocument();
    });

    it('shows nothing in progress once the plan is complete', () => {
        renderPlan({ doneCount: 1, complete: true });

        expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    });
});

describe('PlanMessage call arguments', () => {
    const planWithArgs = (args: Record<string, unknown>) =>
        renderPlan({ steps: [{ label: 'Only', calls: [call('tool', args)] }], doneCount: 1 });

    it('quotes strings and writes other values as JSON', () => {
        planWithArgs({ name: 'a', ids: [1, 2], deep: true });
        expect(screen.getByText('tool(name: "a", ids: [1,2], deep: true)')).toBeInTheDocument();
    });

    it('keeps arguments of exactly 60 characters whole', () => {
        const value = 'x'.repeat(55); // q: "…" adds 5
        planWithArgs({ q: value });
        expect(screen.getByText(`tool(q: "${value}")`)).toBeInTheDocument();
    });

    it('cuts longer arguments at 60 characters', () => {
        const value = 'x'.repeat(56);
        planWithArgs({ q: value });
        expect(screen.getByText(`tool(q: "${'x'.repeat(53)}…)`)).toBeInTheDocument();
    });
});

describe('PlanMessage header', () => {
    const header = (name: RegExp | string) => screen.getByRole('button', { name });

    it('cannot be collapsed while planning, and shows the status', () => {
        renderPlan({ status: 'Querying targets' });

        expect(header('Planning')).toBeDisabled();
        expect(screen.getByText('Querying targets…')).toBeVisible();
    });

    it('collapses by itself when the plan completes, dropping the status', () => {
        renderPlan({ status: 'Querying targets', complete: true });

        expect(header('Plan · 3 steps')).toBeEnabled();
        expect(screen.getByText('Look up')).not.toBeVisible();
        expect(screen.queryByText('Querying targets…')).not.toBeInTheDocument();
    });

    it('opens and closes on click once complete', async () => {
        renderPlan({ complete: true });

        fireEvent.click(header('Plan · 3 steps'));
        expect(screen.getByText('Look up')).toBeVisible();

        fireEvent.click(header('Plan · 3 steps'));
        await waitFor(() => expect(screen.getByText('Look up')).not.toBeVisible());
    });

    it('counts a single step in the singular', () => {
        renderPlan({ steps: [steps[0]], complete: true });
        expect(header('Plan · 1 step')).toBeInTheDocument();
    });
});
