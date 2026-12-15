import { ITask } from '@/domains/instance/Instance.model';
import { Box, Button, Step, StepLabel, Stepper, Typography } from '@mui/material';
import { CircleDashed, Clock } from 'lucide-react';
import { ESidePanelTaskView } from './SidePanelTask';
import { lineClampSx } from '@/ui/sx.helpers';

function SidePanelTaskStepper({
    onSetSelectedView,
    selectedView,
    appTask,
    setupDisabled,
    runDisabled,
    resultsDisabled,
}: {
    setupDisabled: boolean;
    runDisabled: boolean;
    resultsDisabled: boolean;
    selectedView: ESidePanelTaskView;
    appTask: ITask;
    onSetSelectedView: (selectedView: ESidePanelTaskView) => void;
}) {
    const currentActiveStep =
        selectedView === ESidePanelTaskView.SETUP ? 0 : selectedView === ESidePanelTaskView.RUN ? 1 : 2;

    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                width: '100%',
            }}
        >
            <Stepper
                nonLinear
                alternativeLabel
                activeStep={currentActiveStep}
                sx={{ flexGrow: 1 }}
                orientation="horizontal"
            >
                <Step
                    sx={{ display: 'flex', justifyContent: 'center' }}
                    disabled={setupDisabled}
                    completed={!runDisabled}
                >
                    <Button sx={{ width: '100%' }} onClick={() => onSetSelectedView(ESidePanelTaskView.SETUP)}>
                        <StepLabel
                            slots={{
                                stepIcon: setupDisabled
                                    ? () => <Clock style={{ color: 'var(--mui-palette-info-dark)' }} size={22} />
                                    : undefined,
                            }}
                            slotProps={{
                                label: {
                                    sx: { marginTop: '0px !important' },
                                },
                                stepIcon: {
                                    sx: {
                                        width: '20px',
                                        height: '20px',
                                        color: currentActiveStep === 0 ? 'var(--mui-palette-info-main) !important' : '',
                                    },
                                },
                            }}
                        >
                            <Typography
                                sx={{
                                    typography: 'caption',
                                    textTransform: 'none',
                                    color: currentActiveStep === 0 ? 'var(--mui-palette-info-main)' : 'black',
                                    ...lineClampSx(1),
                                }}
                            >
                                Setup
                            </Typography>
                        </StepLabel>
                    </Button>
                </Step>
                <Step
                    sx={{
                        display: 'flex',
                        maxWidth: '100%',
                        justifyContent: 'center',
                        '.MuiStepConnector-root': { top: '17px' },
                    }}
                    completed={!resultsDisabled}
                >
                    <Button
                        sx={{ width: '100%', maxWidth: '100%', ':disabled': { backgroundColor: 'transparent' } }}
                        title={`Run details and logs for ${appTask.name || 'this task'}`}
                        onClick={() => onSetSelectedView(ESidePanelTaskView.RUN)}
                        disabled={runDisabled}
                    >
                        <StepLabel
                            slots={{
                                stepIcon: runDisabled
                                    ? () => <CircleDashed style={{ color: 'var(--mui-palette-info-dark)' }} size={22} />
                                    : undefined,
                            }}
                            slotProps={{
                                label: {
                                    sx: {
                                        marginTop: '0px !important',
                                        maxWidth: '100%',
                                        textTransform: 'none',
                                        fontsize: '10px',
                                    },
                                },
                                stepIcon: {
                                    sx: {
                                        width: '20px',
                                        height: '20px',
                                        color:
                                            currentActiveStep === 1
                                                ? 'var(--mui-palette-info-main) !important'
                                                : 'black',
                                    },
                                },
                            }}
                        >
                            <Typography
                                sx={{
                                    typography: 'caption',
                                    textTransform: 'none',
                                    color: currentActiveStep === 1 ? 'var(--mui-palette-info-main)' : '',
                                    ...lineClampSx(1),
                                }}
                            >
                                Run & logs
                            </Typography>
                        </StepLabel>
                    </Button>
                </Step>
                <Step
                    sx={{ display: 'flex', justifyContent: 'center', '.MuiStepConnector-root': { top: '17px' } }}
                    completed={!resultsDisabled}
                >
                    <Button
                        sx={{ width: '100%', ':disabled': { backgroundColor: 'transparent' } }}
                        onClick={() => onSetSelectedView(ESidePanelTaskView.RESULTS)}
                        disabled={resultsDisabled}
                    >
                        <StepLabel
                            slots={{
                                stepIcon: resultsDisabled
                                    ? () => <CircleDashed style={{ color: 'var(--mui-palette-info-dark)' }} size={22} />
                                    : undefined,
                            }}
                            className="Mui-active"
                            slotProps={{
                                label: {
                                    sx: {
                                        marginTop: '0px !important',
                                    },
                                    className: 'Mui-active',
                                },
                                stepIcon: {
                                    sx: {
                                        width: '20px',
                                        height: '20px',
                                        color:
                                            currentActiveStep === 2
                                                ? 'var(--mui-palette-info-main) !important'
                                                : 'black',
                                    },
                                    className: 'Mui-active',
                                },
                            }}
                        >
                            <Typography
                                sx={{
                                    typography: 'caption',
                                    whiteSpace: 'nowrap',
                                    textTransform: 'none',
                                    color: currentActiveStep === 2 ? 'var(--mui-palette-info-main)' : '',
                                }}
                            >
                                Results
                            </Typography>
                        </StepLabel>
                    </Button>
                </Step>
            </Stepper>
        </Box>
    );
}

export default SidePanelTaskStepper;
