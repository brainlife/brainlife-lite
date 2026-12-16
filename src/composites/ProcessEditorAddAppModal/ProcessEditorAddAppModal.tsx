import DisplayAppSummary from '@/composites/DisplayAppSummary';
import Page from '@/ui/Layout/Page';
import PageSection from '@/ui/Layout/PageSection';
import { getAppNodeId } from '@/domains/instance/useProcessEditorGraph.defs';
import { projectQueries } from '@/domains/project/projectQueries';
import useCreateTask from '@/domains/task/useCreateTask';
import { IApp } from '@/domains/app/App.model';
import { IInstance, ITask } from '@/domains/instance/Instance.model';
import type { ProcessGraphDataNode } from '@/domains/instance/ProcessGraph.model';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Paper,
    Slide,
    Stack,
    Step,
    StepLabel,
    Stepper,
    Typography,
} from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import { useQuery } from '@tanstack/react-query';
import { XIcon } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { forwardRef, ReactElement, useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';
import ProcessEditorAddAppModalInputs from './ProcessEditorAddAppModalInputs';
import ProcessEditorAddAppModalOutputs from './ProcessEditorAddAppModalOutputs';
import ProcessEditorAddAppModalSelectApp from './ProcessEditorAddAppModalSelectApp';
import ProcessEditorAddAppModalSettings from './ProcessEditorAddAppModalSettings';
import {
    ProcessEditorAddAppFieldErrors,
    ProcessEditorAddAppInputConfig,
    ProcessEditorAddAppOutputConfig,
    ProcessEditorAddAppStep,
    processEditorAddAppSteps,
} from './ProcessEditorAddAppModal.types';
import { buildCreateAppTask } from './ProcessEditorAddAppModal.helpers.build';
import { getApiErrorMessage } from './ProcessEditorAddAppModal.helpers.error';
import { validateConfigureSettings, validateSelectInputs } from './ProcessEditorAddAppModal.helpers.validate';
import { getCompatibleDataNodesForAppInput } from './ProcessEditorAddAppModal.utils';
import { appConfigsAsList } from '@/domains/app/App.helpers';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

const Transition = forwardRef(function Transition(
    props: TransitionProps & {
        children: ReactElement<unknown>;
    },
    ref: React.Ref<unknown>
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

function ProcessEditorAddAppModal({
    isOpen,
    onClose,
    instance,
    dataNodes,
    tasksById,
    userId,
    onAdded,
}: {
    isOpen: boolean;
    onClose: () => void;
    instance: IInstance;
    dataNodes: ProcessGraphDataNode[];
    tasksById: Map<string, ITask>;
    userId: string | undefined;
    onAdded: (instanceId: string, node: { id: string }) => void;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const { enqueueSnackbar } = useSnackbar();
    const { mutate, isPending } = useCreateTask();

    const [currentStep, setCurrentStep] = useState(ProcessEditorAddAppStep.SELECT_APP);
    const [selectedApp, setSelectedApp] = useState<IApp>();
    const [appConfig, setAppConfig] = useState<ReturnType<typeof appConfigsAsList>>([]);
    const [inputsConfig, setInputsConfig] = useState<ProcessEditorAddAppInputConfig[]>([]);
    const [outputsConfig, setOutputsConfig] = useState<ProcessEditorAddAppOutputConfig>({
        archive: false,
        archiveDesc: instance.desc || instance.name || 'Process',
        annotations: [],
    });
    const [errors, setErrors] = useState<ProcessEditorAddAppFieldErrors>({});

    const currentStepIndex = processEditorAddAppSteps.findIndex((step) => step.key === currentStep);

    const resetWizard = useCallback(() => {
        setCurrentStep(ProcessEditorAddAppStep.SELECT_APP);
        setSelectedApp(undefined);
        setAppConfig([]);
        setInputsConfig([]);
        setOutputsConfig({
            archive: false,
            archiveDesc: instance.desc || instance.name || 'Process',
            annotations: [],
        });
        setErrors({});
    }, [instance.desc, instance.name]);

    const handleClose = useCallback(() => {
        resetWizard();
        onClose();
    }, [onClose, resetWizard]);

    const handleAppSelected = useCallback(
        (app: IApp) => {
            setSelectedApp(app);
            setAppConfig(appConfigsAsList(app));
            setInputsConfig(
                app.inputs.map((input) => {
                    const compatible = getCompatibleDataNodesForAppInput(input, dataNodes);
                    return {
                        input,
                        selectedData: !input.multi && compatible.length === 1 ? compatible : [],
                    };
                })
            );
            setErrors({});
            setCurrentStep(ProcessEditorAddAppStep.CONFIGURE_SETTINGS);
        },
        [dataNodes]
    );

    const handleBack = () => {
        setErrors({});
        const prevIndex = currentStepIndex - 1;
        if (prevIndex >= 0) {
            setCurrentStep(processEditorAddAppSteps[prevIndex].key);
        }
    };

    const handleSubmit = () => {
        if (!project || !projectId || !selectedApp || !instance._id) return;

        try {
            const task = buildCreateAppTask({
                selectedApp,
                inputsConfig,
                appConfig,
                outputsConfig,
                project,
                instance,
                tasksById,
            });

            mutate(task, {
                onSuccess: (res) => {
                    enqueueSnackbar({
                        message: `Adding ${selectedApp.name} to the process`,
                        variant: 'success',
                    });
                    handleClose();
                    if (res.task?._id) {
                        onAdded(instance._id as string, { id: getAppNodeId(res.task._id) });
                    }
                },
                onError: (error) => {
                    enqueueSnackbar({
                        message: getApiErrorMessage(error, 'There was an error adding the app to the process'),
                        variant: 'error',
                    });
                },
            });
        } catch (error) {
            enqueueSnackbar({
                message: error instanceof Error ? error.message : 'There was an error adding the app to the process',
                variant: 'error',
            });
        }
    };

    const handleNext = () => {
        let stepErrors: ProcessEditorAddAppFieldErrors = {};
        if (currentStep === ProcessEditorAddAppStep.CONFIGURE_SETTINGS) {
            stepErrors = validateConfigureSettings(appConfig);
        } else if (currentStep === ProcessEditorAddAppStep.SELECT_INPUTS) {
            stepErrors = validateSelectInputs(inputsConfig);
        }
        if (Object.keys(stepErrors).length > 0) {
            setErrors(stepErrors);
            enqueueSnackbar(
                'There are some errors in the form. Please check all steps and make sure that everything was inputted correctly',
                { variant: 'warning' }
            );
            return;
        }

        setErrors({});
        if (currentStep === ProcessEditorAddAppStep.CONFIGURE_OUTPUTS) {
            handleSubmit();
            return;
        }

        const nextIndex = currentStepIndex + 1;
        if (nextIndex < processEditorAddAppSteps.length) {
            setCurrentStep(processEditorAddAppSteps[nextIndex].key);
        }
    };

    return (
        <Dialog
            open={isOpen}
            onClose={handleClose}
            fullScreen
            slots={{ transition: Transition }}
            slotProps={{
                paper: {
                    elevation: 0,
                    sx: {
                        bgcolor: 'background.default',
                        containerType: 'inline-size',
                    },
                },
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    flex: 1,
                    minHeight: 0,
                }}
            >
                <DialogTitle sx={{ mx: { '@': '2rem', '@lg': '3rem', padding: '2rem 1rem 1rem 1rem' } }}>
                    <Paper elevation={0} sx={{ bgcolor: 'background.paper', px: 2, py: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="h6" color="primary">
                                Run App on Data
                            </Typography>
                            <IconButton onClick={handleClose} color="error">
                                <XIcon size={24} />
                            </IconButton>
                        </Box>
                        <Stepper activeStep={currentStepIndex} sx={{ marginTop: '0.5rem' }}>
                            {processEditorAddAppSteps.map((step) => (
                                <Step key={step.key}>
                                    <StepLabel>{step.label}</StepLabel>
                                </Step>
                            ))}
                        </Stepper>
                    </Paper>
                </DialogTitle>
                {currentStep === ProcessEditorAddAppStep.SELECT_APP || !selectedApp ? (
                    <ProcessEditorAddAppModalSelectApp
                        userId={userId}
                        dataNodes={dataNodes}
                        onClose={handleClose}
                        onNext={handleAppSelected}
                    />
                ) : (
                    <>
                        <DialogContent sx={{ ...sleekScrollbarSx, flex: 1, minHeight: 0, padding: 0 }}>
                            <Page>
                                <Stack spacing={2}>
                                    <PageSection>
                                        <DisplayAppSummary
                                            app={selectedApp}
                                            outputAnnotations={outputsConfig.archive ? outputsConfig.annotations : []}
                                        />
                                    </PageSection>
                                    {currentStep === ProcessEditorAddAppStep.CONFIGURE_SETTINGS ? (
                                        <ProcessEditorAddAppModalSettings
                                            selectedApp={selectedApp}
                                            appConfig={appConfig}
                                            errors={errors.appConfig}
                                            onChange={(nextAppConfig) => {
                                                setAppConfig(nextAppConfig);
                                                setErrors(validateConfigureSettings(nextAppConfig));
                                            }}
                                        />
                                    ) : currentStep === ProcessEditorAddAppStep.SELECT_INPUTS ? (
                                        <ProcessEditorAddAppModalInputs
                                            inputsConfig={inputsConfig}
                                            dataNodes={dataNodes}
                                            tasksById={tasksById}
                                            errors={errors.inputsConfig}
                                            onChange={(nextInputsConfig) => {
                                                setInputsConfig(nextInputsConfig);
                                                setErrors(validateSelectInputs(nextInputsConfig));
                                            }}
                                        />
                                    ) : (
                                        <ProcessEditorAddAppModalOutputs
                                            selectedApp={selectedApp}
                                            outputsConfig={outputsConfig}
                                            onChange={setOutputsConfig}
                                        />
                                    )}
                                </Stack>
                            </Page>
                        </DialogContent>
                        <DialogActions
                            sx={{
                                padding: '1rem 4rem',
                                marginRight: '6px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                backgroundColor: 'surfaceMuted',
                            }}
                        >
                            <Button color="error" onClick={handleBack}>
                                {currentStep === ProcessEditorAddAppStep.CONFIGURE_SETTINGS
                                    ? 'Back to Select App'
                                    : 'Back'}
                            </Button>
                            <Button
                                variant="contained"
                                loading={isPending}
                                color="primary"
                                sx={{ width: '250px' }}
                                onClick={handleNext}
                            >
                                {currentStep === ProcessEditorAddAppStep.CONFIGURE_OUTPUTS ? 'Add App' : 'Next'}
                            </Button>
                        </DialogActions>
                    </>
                )}
            </Box>
        </Dialog>
    );
}

export default ProcessEditorAddAppModal;
