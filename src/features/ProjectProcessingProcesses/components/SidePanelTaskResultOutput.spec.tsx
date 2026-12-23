import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ITask } from '@/domains/instance/Instance.model';
import type { ProcessGraphDataNode } from '@/domains/instance/ProcessGraph.model';
import { ETaskStatus } from '@/domains/task/Task.model';
import SidePanelTaskResultOutput from './SidePanelTaskResultOutput';

vi.mock('react-router-dom', () => ({ useParams: () => ({ projectId: 'project-1' }) }));
vi.mock('@/app/AuthContext', () => ({
    useAuth: () => ({ auth: { jwt: 'token', payload: { sub: 1 } }, refreshJwt: vi.fn() }),
}));
vi.mock('@/domains/datatype/Datatype', () => ({ default: () => null }));
vi.mock('@/composites/DataStatusIcon', () => ({ default: () => null }));
vi.mock('@/composites/SidePanelTaskActions/SidePanelTaskActions', () => ({ default: () => null }));
vi.mock('@/domains/taskRun/TaskStatus', () => ({ default: () => <div>task status</div> }));

const shownValidation = (validatorStatus: ETaskStatus | undefined, hasValidatorTask = true) => {
    render(
        <SidePanelTaskResultOutput
            dataNode={
                {
                    validatorTaskId: 'validator',
                    validatorStatus,
                    output: { id: 'out' },
                } as unknown as ProcessGraphDataNode
            }
            appTask={{ _id: 'task-1' } as unknown as ITask}
            tasksById={new Map(hasValidatorTask ? [['validator', { _id: 'validator' } as unknown as ITask]] : [])}
        />
    );
    return screen.queryAllByText(/^Validat/).map((label) => label.textContent);
};

describe('SidePanelTaskResultOutput validation', () => {
    it.each([
        [ETaskStatus.FAILED, true, ['Validation failed:']],
        [ETaskStatus.FAILED, false, []],
        [ETaskStatus.RUNNING, true, ['Validating']],
        [ETaskStatus.RUNNING, false, ['Validating']],
        [ETaskStatus.FINISHED, true, ['Validation']],
        [ETaskStatus.FINISHED, false, []],
        [undefined, true, []],
    ])('status %s with the validator task loaded: %s', (status, hasValidatorTask, labels) => {
        expect(shownValidation(status, hasValidatorTask)).toEqual(labels);
        expect(screen.getByText('Metadata')).toBeInTheDocument();
    });
});
