import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { Box, Step, StepContent, StepProps } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import SidePanelTaskRun from './SidePanelTaskRun';
import SidePanelTaskResults from './SidePanelTaskResults';
import SidePanelTaskSetup from './SidePanelTaskSetup';
import SidePanelTaskStepper from './SidePanelTaskStepper';
import TaskStepHeader from './TaskStepHeader';
import { getInputTasksForAppTask, getSecondaryTasksForAppTask } from '@/utils/Task.helpers';

export enum ESidePanelTaskView {
    SETUP = 'SETUP',
    RUN = 'RUN',
    RESULTS = 'RESULTS',
}

function SidePanelTask({
    isSelected,
    appTask,
    tasks,
    ...stepProps
}: {
    isSelected: boolean;
    appTask: IFlowchartTask;
    tasks: ITask[];
} & StepProps) {
    const [expanded, setExpanded] = useState(isSelected);

    useEffect(() => {
        setExpanded(isSelected);
    }, [isSelected]);

    const inputTasks = useMemo(() => {
        return getInputTasksForAppTask(appTask, tasks);
    }, [appTask, tasks]);

    const secondaryTasks = useMemo(() => {
        return getSecondaryTasksForAppTask(appTask, tasks || []);
    }, [appTask, tasks]);

    const appRunStepEnabled = useMemo(() => {
        return (
            appTask.status === ETaskStatus.FINISHED ||
            inputTasks.every((stagingTask) => {
                return stagingTask.status === ETaskStatus.FINISHED;
            })
        );
    }, [appTask.status, inputTasks]);

    const resultsStepEnabled = useMemo(() => {
        return appTask.status === ETaskStatus.FINISHED && appRunStepEnabled;
    }, [appTask.status, appRunStepEnabled]);

    const [currentView, setCurrentView] = useState<ESidePanelTaskView>(
        resultsStepEnabled
            ? ESidePanelTaskView.RESULTS
            : appRunStepEnabled
              ? ESidePanelTaskView.RUN
              : ESidePanelTaskView.SETUP
    );

    return (
        <Step expanded={expanded} active={false} className="MuiActive" disabled={false} {...stepProps}>
            <TaskStepHeader
                expanded={expanded}
                setExpanded={setExpanded}
                name={appTask.name}
                status={appTask.status || ETaskStatus.UNKNOWN}
            />
            <StepContent sx={{ paddingLeft: '24px', paddingRight: '0.5rem' }}>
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
                {currentView === ESidePanelTaskView.SETUP ? (
                    <SidePanelTaskSetup inputTasks={inputTasks} />
                ) : currentView === ESidePanelTaskView.RUN ? (
                    <SidePanelTaskRun appTask={appTask} />
                ) : (
                    <SidePanelTaskResults appTask={appTask} secondaryTasks={secondaryTasks} />
                )}
            </StepContent>
        </Step>
    );
}

export default SidePanelTask;
