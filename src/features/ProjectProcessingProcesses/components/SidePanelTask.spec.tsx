import { fireEvent, render, screen } from '@testing-library/react';
import { Stepper } from '@mui/material';
import { describe, expect, it, vi } from 'vitest';
import type { ProcessGraph } from '@/domains/instance/ProcessGraph.model';
import type { ITask } from '@/domains/instance/Instance.model';
import { ETaskStatus } from '@/domains/task/Task.model';
import SidePanelAppTask, { ESidePanelTaskView } from './SidePanelTask';

const stepperViews: ESidePanelTaskView[] = [];

vi.mock('@/app/AuthContext', () => ({ useAuth: () => ({ auth: { jwt: 'token' } }) }));
vi.mock('./TaskStepHeader', () => ({ default: () => null }));
vi.mock('./SidePanelTaskSetup', () => ({ default: () => <div>setup view</div> }));
vi.mock('@/domains/taskRun/SidePanelTaskRun', () => ({ default: () => <div>run view</div> }));
vi.mock('./SidePanelTaskResults', () => ({ default: () => <div>results view</div> }));
vi.mock('./SidePanelTaskStepper', () => ({
    default: ({
        selectedView,
        onSetSelectedView,
    }: {
        selectedView: ESidePanelTaskView;
        onSetSelectedView: (view: ESidePanelTaskView) => void;
    }) => {
        stepperViews.push(selectedView);
        return <button onClick={() => onSetSelectedView(ESidePanelTaskView.SETUP)}>pick setup</button>;
    },
}));

const inputTask = { _id: 'input-1', status: ETaskStatus.FINISHED } as unknown as ITask;
const tasksById = new Map([['input-1', inputTask]]);
const buildAppTask = (status: ETaskStatus) =>
    ({ _id: 'app-1', name: 'App', status, config: { _inputs: [{ task_id: 'input-1' }] } }) as unknown as ITask;

const renderTask = (status: ETaskStatus) => (
    <Stepper orientation="vertical">
        <SidePanelAppTask
            isSelected
            onSelect={vi.fn()}
            appTask={buildAppTask(status)}
            graph={{} as ProcessGraph}
            tasksById={tasksById}
        />
    </Stepper>
);

describe('SidePanelAppTask view', () => {
    it('opens on the run view on the first render when the inputs are done', () => {
        stepperViews.length = 0;
        render(renderTask(ETaskStatus.RUNNING));

        expect(stepperViews[0]).toBe(ESidePanelTaskView.RUN);
        expect(screen.getByText('run view')).toBeInTheDocument();
    });

    it('keeps the view the user picked until the task status moves it on', () => {
        const { rerender } = render(renderTask(ETaskStatus.RUNNING));
        fireEvent.click(screen.getByText('pick setup'));
        expect(screen.getByText('setup view')).toBeInTheDocument();

        rerender(renderTask(ETaskStatus.RUNNING));
        expect(screen.getByText('setup view')).toBeInTheDocument();

        rerender(renderTask(ETaskStatus.FINISHED));
        expect(screen.getByText('results view')).toBeInTheDocument();
    });
});
