import { fireEvent, render, screen } from '@testing-library/react';
import { ITaskStatus } from '../contexts/AssistantContext.types';
import TaskStatusBar from './TaskStatusBar';

const task = (status: ITaskStatus['status'], extra: Partial<ITaskStatus> = {}): ITaskStatus => ({
    job_id: 'job-1',
    label: 'Tractography',
    tool_name: 'brainlife-submit',
    kind: 'job',
    status,
    check_attempts: 0,
    ...extra,
});

function renderBar(tasks: ITaskStatus[]) {
    const onDismiss = vi.fn();
    const onCancel = vi.fn();
    const view = render(<TaskStatusBar tasks={tasks} onDismiss={onDismiss} onCancel={onCancel} />);
    return { onDismiss, onCancel, ...view };
}

describe('TaskStatusBar actions', () => {
    it('renders nothing without tasks', () => {
        const { container } = renderBar([]);
        expect(container).toBeEmptyDOMElement();
    });

    it('offers to cancel a running task, not to dismiss it', () => {
        const { onCancel, onDismiss } = renderBar([task('pending')]);

        expect(screen.queryByRole('button', { name: 'Dismiss Tractography' })).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Cancel Tractography' }));

        expect(onCancel.mock.calls).toEqual([['job-1']]);
        expect(onDismiss).not.toHaveBeenCalled();
    });

    it.each(['completed', 'failed', 'cancelled'] as const)(
        'offers to dismiss a %s task, not to cancel it',
        (status) => {
            const { onCancel, onDismiss } = renderBar([task(status)]);

            expect(screen.queryByRole('button', { name: 'Cancel Tractography' })).not.toBeInTheDocument();
            fireEvent.click(screen.getByRole('button', { name: 'Dismiss Tractography' }));

            expect(onDismiss.mock.calls).toEqual([['job-1']]);
            expect(onCancel).not.toHaveBeenCalled();
        }
    );

    it('acts on the task whose button was pressed', () => {
        const { onCancel } = renderBar([task('pending'), task('pending', { job_id: 'job-2', label: 'Connectivity' })]);

        fireEvent.click(screen.getByRole('button', { name: 'Cancel Connectivity' }));

        expect(onCancel.mock.calls).toEqual([['job-2']]);
    });
});

describe('TaskStatusBar status', () => {
    it.each([
        ['pending', 'running'],
        ['completed', 'completed'],
        ['failed', 'failed'],
        ['cancelled', 'cancelled'],
    ] as const)('labels a %s task as %s', (status, label) => {
        renderBar([task(status)]);
        expect(screen.getByText(label)).toBeInTheDocument();
    });

    it('shows why a task failed', () => {
        renderBar([task('failed', { error: 'Out of memory' })]);
        expect(screen.getByText('Out of memory')).toBeInTheDocument();
    });

    it('shows an error only on a failed task', () => {
        renderBar([task('completed', { error: 'Earlier retry failed' })]);
        expect(screen.queryByText('Earlier retry failed')).not.toBeInTheDocument();
    });

    it('counts status checks only while a task is running', () => {
        const { rerender } = renderBar([task('pending', { check_attempts: 2 })]);
        expect(screen.getByText('check #2')).toBeInTheDocument();

        rerender(
            <TaskStatusBar tasks={[task('completed', { check_attempts: 2 })]} onDismiss={vi.fn()} onCancel={vi.fn()} />
        );
        expect(screen.queryByText('check #2')).not.toBeInTheDocument();
    });

    it('does not count checks before the first one', () => {
        renderBar([task('pending')]);
        expect(screen.queryByText(/check #/)).not.toBeInTheDocument();
    });

    it('names the tool and the kind of task', () => {
        renderBar([task('pending')]);
        expect(screen.getByText('brainlife-submit · job')).toBeInTheDocument();
    });
});
