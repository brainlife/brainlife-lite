import { taskQueries } from '@/hooks/taskQueries';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { Box, Skeleton, Step, StepContent, StepProps } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import SidePanelTaskResults from './SidePanelTaskResults';
import SidePanelTaskRun from './SidePanelTaskRun';
import SidePanelTaskSetup from './SidePanelTaskSetup';
import SidePanelTaskStepper from './SidePanelTaskStepper';
import TaskStepHeader from './TaskStepHeader';

export enum ESidePanelTaskView {
    SETUP = 'SETUP',
    RUN = 'RUN',
    RESULTS = 'RESULTS',
}

function SidePanelAppTask({
    isSelected,
    onSelect,
    appTask,
    ...stepProps
}: {
    isSelected: boolean;
    onSelect: (selected: boolean) => void;
    appTask: ITask;
} & Omit<StepProps, 'onSelect'>) {
    const { data: inputTasks, isLoading } = useQuery(
        taskQueries.filter({
            find: {
                _id: { $in: (appTask.config?._inputs ?? []).map((input) => input?.task_id ?? '') },
            },
        })
    );

    const appRunStepEnabled = useMemo(() => {
        if (isLoading) return false;

        const allInputTasksComplete = (inputTasks ?? []).every(
            (inputTask) => inputTask.status === ETaskStatus.FINISHED || inputTask.status === ETaskStatus.REMOVED
        );
        return allInputTasksComplete;
    }, [inputTasks, isLoading]);

    const resultsStepEnabled = useMemo(() => {
        if (isLoading) return false;
        return appTask.status === ETaskStatus.FINISHED && appRunStepEnabled;
    }, [appTask.status, appRunStepEnabled, isLoading]);

    useEffect(() => {
        if (isLoading) return;

        setCurrentView(
            resultsStepEnabled
                ? ESidePanelTaskView.RESULTS
                : appRunStepEnabled
                  ? ESidePanelTaskView.RUN
                  : ESidePanelTaskView.SETUP
        );
    }, [resultsStepEnabled, appRunStepEnabled, isLoading]);

    const [currentView, setCurrentView] = useState<ESidePanelTaskView>(ESidePanelTaskView.SETUP);

    if (isLoading) {
        return (
            <Step expanded={isSelected} active={false} className="MuiActive" disabled={false} {...stepProps}>
                <TaskStepHeader
                    expanded={isSelected}
                    setExpanded={onSelect}
                    name={appTask.name}
                    status={appTask.status || ETaskStatus.UNKNOWN}
                />
                <StepContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-around' }}>
                        <Skeleton width="30px" height="30px" variant="circular" />
                        <Skeleton width="30px" height="30px" variant="circular" />
                        <Skeleton width="30px" height="30px" variant="circular" />
                    </Box>
                    <Skeleton width="100%" height="60px" />
                    <Skeleton width="100%" height="60px" />
                    <Skeleton width="100%" height="60px" />
                </StepContent>
            </Step>
        );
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
                {currentView === ESidePanelTaskView.SETUP ? (
                    <SidePanelTaskSetup inputTasks={inputTasks ?? []} />
                ) : currentView === ESidePanelTaskView.RUN ? (
                    <SidePanelTaskRun appTask={appTask} />
                ) : (
                    <SidePanelTaskResults appTask={appTask} />
                )}
            </StepContent>
        </Step>
    );
}

export default SidePanelAppTask;
