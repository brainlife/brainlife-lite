import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SidePanelContents from './SidePanelContents';

const mocks = vi.hoisted(() => ({
    setup: {},
    graph: { nodes: [] as object[], edges: [] },
    toggleProcessesSelectedTask: vi.fn(),
}));

vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@tanstack/react-query')>()),
    useQuery: () => ({ data: { _id: 'instance-1', desc: 'My process' }, isLoading: false }),
}));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: vi.fn() }) }));
vi.mock('@/app/ProjectProcessingNavigationContext', () => ({
    useProjectProcessingNavigation: () => ({
        processesSelectedTaskIds: ['app-task'],
        toggleProcessesSelectedTask: mocks.toggleProcessesSelectedTask,
    }),
}));
vi.mock('@/domains/instance/useProcessEditorSetup', () => ({ default: () => mocks.setup }));
vi.mock('@/domains/instance/useProcessEditorGraph.graph', () => ({ buildProcessGraph: () => mocks.graph }));
vi.mock('@/domains/instance/useUpdateInstanceById', () => ({ default: () => ({ mutate: vi.fn() }) }));
vi.mock('@/domains/instance/CreateProcessModal', () => ({ default: () => null }));
vi.mock('./SidePanelContentsActions', () => ({ default: () => null }));
vi.mock('./SidePanelNoAppTasks', () => ({
    default: ({ stagingTasks }: { stagingTasks: object[] }) => <div>{stagingTasks.length} staging tasks</div>,
}));
vi.mock('./SidePanelTask', () => ({
    default: ({ isSelected, onSelect }: { isSelected: boolean; onSelect: (selected: boolean) => void }) => (
        <button aria-pressed={isSelected} onClick={() => onSelect(!isSelected)}>
            app task
        </button>
    ),
}));

const stagingNode = { kind: 'data', role: 'staging', producerTaskId: 'staging-task' };
const appNode = { kind: 'app', taskId: 'app-task' };

const renderContents = (nodes: object[], isLoading = false) => {
    mocks.graph = { nodes, edges: [] };
    mocks.setup = {
        tasksById: new Map([
            ['app-task', { _id: 'app-task' }],
            ['staging-task', { _id: 'staging-task' }],
        ]),
        isLoading,
    };
    render(<SidePanelContents selectedInstanceId="instance-1" onCloseSidePanel={vi.fn()} />);
};

describe('SidePanelContents', () => {
    beforeEach(() => vi.clearAllMocks());

    it('shows a spinner while the tasks load', () => {
        renderContents([appNode], true);
        expect(screen.getByRole('progressbar')).toBeInTheDocument();
        expect(screen.queryByText('app task')).not.toBeInTheDocument();
    });

    it('lists the app tasks and toggles their selection', () => {
        renderContents([stagingNode, appNode]);
        const appTask = screen.getByRole('button', { name: 'app task', pressed: true });
        fireEvent.click(appTask);
        expect(mocks.toggleProcessesSelectedTask).toHaveBeenCalledWith('app-task', false);
        expect(screen.queryByText('1 staging tasks')).not.toBeInTheDocument();
    });

    it('shows the staging tasks when there are no app tasks', () => {
        renderContents([stagingNode]);
        expect(screen.getByText('1 staging tasks')).toBeInTheDocument();
    });
});
