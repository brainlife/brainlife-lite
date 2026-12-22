import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ITask } from '@/domains/instance/Instance.model';
import type { IProcessEditorDataNodeData } from '@/domains/instance/ProcessGraph.model';
import { ETaskStatus } from '@/domains/task/Task.model';
import ProcessEditorNodeModalData from './ProcessEditorNodeModalData';

vi.mock('react-router-dom', () => ({ useParams: () => ({ projectId: 'project-1' }) }));
vi.mock('@/app/AuthContext', () => ({
    useAuth: () => ({ auth: { jwt: 'token', payload: { sub: 1 } }, refreshJwt: vi.fn() }),
}));
vi.mock('@/domains/datatype/Datatype', () => ({ default: () => null }));
vi.mock('@/composites/DataStatusIcon', () => ({ default: () => null }));
vi.mock('@/composites/SidePanelTaskActions/SidePanelTaskActions', () => ({
    default: ({ archive }: { archive?: { taskId: string } }) => (
        <div>{archive ? `archivable actions for ${archive.taskId}` : 'actions'}</div>
    ),
}));
vi.mock('@/domains/taskRun/SidePanelTaskRun', () => ({ default: () => <div>run details</div> }));

const producerTask = { _id: 'task-1' } as unknown as ITask;

const renderData = (data: object, tasksById = new Map([['task-1', producerTask]])) =>
    render(
        <ProcessEditorNodeModalData
            data={{ producerTaskId: 'task-1', output: { id: 'out' }, ...data } as unknown as IProcessEditorDataNodeData}
            tasksById={tasksById}
        />
    );

describe('ProcessEditorNodeModalData', () => {
    it('reports a missing producer task', () => {
        renderData({ role: 'input' }, new Map());
        expect(screen.getByText('Could not find the task that produced this data')).toBeInTheDocument();
        expect(screen.queryByText('actions')).not.toBeInTheDocument();
    });

    it.each(['input', 'staging'])('shows only the actions for %s data', (role) => {
        renderData({ role });
        expect(screen.getByText('actions')).toBeInTheDocument();
        expect(screen.queryByText('Metadata')).not.toBeInTheDocument();
    });

    it('shows the archive actions and metadata for finished output data', () => {
        renderData({ role: 'output', producerStatus: ETaskStatus.FINISHED });
        expect(screen.getByText('archivable actions for task-1')).toBeInTheDocument();
        expect(screen.getByText('Metadata')).toBeInTheDocument();
    });

    it('says when output data has not been produced yet', () => {
        renderData({ role: 'output', producerStatus: ETaskStatus.RUNNING });
        expect(screen.getByText('This output has not been produced yet.')).toBeInTheDocument();
        expect(screen.getByText('Metadata')).toBeInTheDocument();
    });
});
