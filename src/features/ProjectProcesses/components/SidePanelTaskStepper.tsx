import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import { Box, Button, Step, StepLabel, Stepper, Typography } from '@mui/material';
import { CircleDashed, Clock } from 'lucide-react';
import { ESidePanelTaskView } from './SidePanelTask';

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
    appTask: IFlowchartTask;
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
                                    sx: {
                                        marginTop: '0px !important',
                                    },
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
                                    fontSize: '10px',
                                    textTransform: 'none',
                                    color: currentActiveStep === 0 ? 'var(--mui-palette-info-main)' : 'black',
                                }}
                                className="line-clamp-1"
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
                        sx={{ width: '100%', maxWidth: '100%' }}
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
                                    fontSize: '10px',
                                    textTransform: 'none',
                                    color: currentActiveStep === 1 ? 'var(--mui-palette-info-main)' : '',
                                }}
                                className="line-clamp-1"
                            >
                                {appTask.name} Lorem ipsum dolor sit amet consectetur adipisicing elit. Vero sed
                                perferendis amet vel sint ad sit iusto doloribus minus magnam? Assumenda temporibus
                                labore iusto, exercitationem sit ab quidem excepturi similique.
                            </Typography>
                        </StepLabel>
                    </Button>
                </Step>
                <Step
                    sx={{ display: 'flex', justifyContent: 'center', '.MuiStepConnector-root': { top: '17px' } }}
                    completed={!resultsDisabled}
                >
                    <Button
                        sx={{ width: '100%' }}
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
                                    fontSize: '10px',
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
