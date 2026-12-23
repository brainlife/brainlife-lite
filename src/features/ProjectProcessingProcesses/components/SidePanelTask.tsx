import { useAuth } from '@/app/AuthContext';
import type { ProcessGraph } from '@/domains/instance/ProcessGraph.model';
import { ETaskStatus } from '@/domains/task/Task.model';
import { ITask } from '@/domains/instance/Instance.model';
import { Box, Button, Step, StepContent, StepProps } from '@mui/material';
import { useMemo, useState } from 'react';
import SidePanelTaskResults from './SidePanelTaskResults';
import SidePanelTaskRun from '@/domains/taskRun/SidePanelTaskRun';
import SidePanelTaskSetup from './SidePanelTaskSetup';
import SidePanelTaskStepper from './SidePanelTaskStepper';
import TaskStepHeader from './TaskStepHeader';

export enum ESidePanelTaskView {
    SETUP = 'SETUP',
    RUN = 'RUN',
    RESULTS = 'RESULTS',
}

function SidePanelTaskView({
    currentView,
    onViewChange,
    inputTasks,
    appTask,
    graph,
    tasksById,
    token,
}: {
    currentView: ESidePanelTaskView;
    onViewChange: (view: ESidePanelTaskView) => void;
    inputTasks: ITask[];
    appTask: ITask;
    graph: ProcessGraph;
    tasksById: Map<string, ITask>;
    token: string | undefined;
}) {
    if (currentView === ESidePanelTaskView.SETUP) return <SidePanelTaskSetup inputTasks={inputTasks} />;
    if (currentView === ESidePanelTaskView.RUN) return <SidePanelTaskRun appTask={appTask} token={token} />;

    return (
        <>
            {appTask.aws_job_id && (
                <Button
                    variant="outlined"
                    size="small"
                    sx={{ mb: 1 }}
                    onClick={() => onViewChange(ESidePanelTaskView.RUN)}
                >
                    View CloudWatch logs
                </Button>
            )}
            <SidePanelTaskResults appTask={appTask} graph={graph} tasksById={tasksById} />
        </>
    );
}

function SidePanelAppTask({
    isSelected,
    onSelect,
    appTask,
    graph,
    tasksById,
    ...stepProps
}: {
    isSelected: boolean;
    onSelect: (selected: boolean) => void;
    appTask: ITask;
    graph: ProcessGraph;
    tasksById: Map<string, ITask>;
} & Omit<StepProps, 'onSelect'>) {
    const { auth } = useAuth();
    const inputTasks = useMemo(() => {
        return (appTask.config?._inputs ?? []).flatMap((input) => {
            if (!input.task_id) return [];
            const task = tasksById.get(input.task_id);
            return task ? [task] : [];
        });
    }, [appTask.config?._inputs, tasksById]);

    const appRunStepEnabled = useMemo(() => {
        return inputTasks.every(
            (inputTask) => inputTask.status === ETaskStatus.FINISHED || inputTask.status === ETaskStatus.REMOVED
        );
    }, [inputTasks]);

    const resultsStepEnabled = appTask.status === ETaskStatus.FINISHED && appRunStepEnabled;

    let defaultView = ESidePanelTaskView.SETUP;
    if (resultsStepEnabled) {
        defaultView = ESidePanelTaskView.RESULTS;
    } else if (appRunStepEnabled) {
        defaultView = ESidePanelTaskView.RUN;
    }
    const [currentView, setCurrentView] = useState(defaultView);
    const [prevDefaultView, setPrevDefaultView] = useState(defaultView);
    if (prevDefaultView !== defaultView) {
        setPrevDefaultView(defaultView);
        setCurrentView(defaultView);
    }

    return (
        <Step expanded={isSelected} active={false} className="MuiActive" disabled={false} {...stepProps}>
            <TaskStepHeader
                expanded={isSelected}
                setExpanded={onSelect}
                name={appTask.name}
                status={appTask.status || ETaskStatus.UNKNOWN}
            />
            <StepContent
                sx={{ paddingLeft: '24px', paddingRight: '0.5rem' }}
                slotProps={{ transition: { unmountOnExit: false } }}
            >
                <Box sx={{ marginTop: '0px', marginBottom: '0.5rem' }}>
                    <SidePanelTaskStepper
                        appTask={appTask}
                        setupDisabled={false}
                        runDisabled={!appRunStepEnabled}
                        resultsDisabled={!resultsStepEnabled}
                        onSetSelectedView={setCurrentView}
                        selectedView={currentView}
                    />
                </Box>
                <SidePanelTaskView
                    currentView={currentView}
                    onViewChange={setCurrentView}
                    inputTasks={inputTasks}
                    appTask={appTask}
                    graph={graph}
                    tasksById={tasksById}
                    token={auth.jwt}
                />
            </StepContent>
        </Step>
    );
}

export default SidePanelAppTask;
