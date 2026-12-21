import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ITask } from '@/domains/instance/Instance.model';
import { ETaskStatus } from '@/domains/task/Task.model';
import SidePanelTaskSetupInputTask from './SidePanelTaskSetupInputTask';

vi.mock('@/app/AuthContext', () => ({ useAuth: () => ({ auth: { jwt: 'token', payload: {} }, refreshJwt: vi.fn() }) }));
vi.mock('./DatatypeFetcher', () => ({ default: () => null }));
vi.mock('@/composites/SidePanelTaskActions/SidePanelTaskActions', () => ({
    default: () => <div>dataset actions</div>,
}));
vi.mock('@/domains/taskRun/SidePanelTaskRun', () => ({ default: () => <div>run view</div> }));

const buildTask = (status: ETaskStatus) =>
    ({ _id: 'stager-1', status, config: { _outputs: [{ id: 'out-1', dataset_id: 'd1' }] } }) as unknown as ITask;

describe('SidePanelTaskSetupInputTask', () => {
    it('switches to the datasets when the stager finishes', () => {
        const { rerender } = render(<SidePanelTaskSetupInputTask task={buildTask(ETaskStatus.RUNNING)} />);
        expect(screen.getByText('run view')).toBeInTheDocument();

        rerender(<SidePanelTaskSetupInputTask task={buildTask(ETaskStatus.FINISHED)} />);
        expect(screen.getByText('dataset actions')).toBeInTheDocument();
    });

    it('keeps the run view the user picked while the stager stays finished', () => {
        const { rerender } = render(<SidePanelTaskSetupInputTask task={buildTask(ETaskStatus.FINISHED)} />);
        fireEvent.click(screen.getByRole('button', { name: 'Run Logs and Configs' }));
        expect(screen.getByText('run view')).toBeInTheDocument();

        rerender(<SidePanelTaskSetupInputTask task={buildTask(ETaskStatus.FINISHED)} />);
        expect(screen.getByText('run view')).toBeInTheDocument();
    });
});
