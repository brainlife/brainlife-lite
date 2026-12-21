import DisplayAppSummary from '@/composites/DisplayAppSummary';
import Page from '@/ui/Layout/Page';
import PageSection from '@/ui/Layout/PageSection';
import { IApp } from '@/domains/app/App.model';
import { IInstance, ITask } from '@/domains/instance/Instance.model';
import type { ProcessGraphDataNode } from '@/domains/instance/ProcessGraph.model';
import { Box, Button, Dialog, DialogActions, DialogContent, Slide, Stack } from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import { forwardRef, ReactElement } from 'react';
import ProcessEditorAddAppModalHeader from './ProcessEditorAddAppModalHeader';
import ProcessEditorAddAppModalInputs from './ProcessEditorAddAppModalInputs';
import ProcessEditorAddAppModalOutputs from './ProcessEditorAddAppModalOutputs';
import ProcessEditorAddAppModalSelectApp from './ProcessEditorAddAppModalSelectApp';
import ProcessEditorAddAppModalSettings from './ProcessEditorAddAppModalSettings';
import { ProcessEditorAddAppStep } from './ProcessEditorAddAppModal.types';
import useProcessEditorAddAppWizard from './useProcessEditorAddAppWizard';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

const Transition = forwardRef(function Transition(
    props: TransitionProps & {
        children: ReactElement<unknown>;
    },
    ref: React.Ref<unknown>
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

type WizardState = ReturnType<typeof useProcessEditorAddAppWizard>;

type WizardStepProps = Pick<WizardState, 'currentStep' | 'appConfig' | 'inputsConfig' | 'outputsConfig' | 'errors'> & {
    selectedApp: IApp;
    dataNodes: ProcessGraphDataNode[];
    tasksById: Map<string, ITask>;
    onAppConfigChange: WizardState['handleAppConfigChange'];
    onInputsConfigChange: WizardState['handleInputsConfigChange'];
    onOutputsConfigChange: WizardState['handleOutputsConfigChange'];
};

function ProcessEditorAddAppModalStep({
    currentStep,
    selectedApp,
    appConfig,
    inputsConfig,
    outputsConfig,
    errors,
    dataNodes,
    tasksById,
    onAppConfigChange,
    onInputsConfigChange,
    onOutputsConfigChange,
}: WizardStepProps) {
    if (currentStep === ProcessEditorAddAppStep.CONFIGURE_SETTINGS) {
        return (
            <ProcessEditorAddAppModalSettings
                selectedApp={selectedApp}
                appConfig={appConfig}
                errors={errors.appConfig}
                onChange={onAppConfigChange}
            />
        );
    }
    if (currentStep === ProcessEditorAddAppStep.SELECT_INPUTS) {
        return (
            <ProcessEditorAddAppModalInputs
                inputsConfig={inputsConfig}
                dataNodes={dataNodes}
                tasksById={tasksById}
                errors={errors.inputsConfig}
                onChange={onInputsConfigChange}
            />
        );
    }
    return (
        <ProcessEditorAddAppModalOutputs
            selectedApp={selectedApp}
            outputsConfig={outputsConfig}
            onChange={onOutputsConfigChange}
        />
    );
}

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
    const {
        currentStep,
        currentStepIndex,
        selectedApp,
        appConfig,
        inputsConfig,
        outputsConfig,
        errors,
        isPending,
        handleClose,
        handleAppSelected,
        handleAppConfigChange,
        handleInputsConfigChange,
        handleOutputsConfigChange,
        handleBack,
        handleNext,
    } = useProcessEditorAddAppWizard({ onClose, instance, dataNodes, tasksById, onAdded });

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
                <ProcessEditorAddAppModalHeader activeStepIndex={currentStepIndex} onClose={handleClose} />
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
                                    <ProcessEditorAddAppModalStep
                                        currentStep={currentStep}
                                        selectedApp={selectedApp}
                                        appConfig={appConfig}
                                        inputsConfig={inputsConfig}
                                        outputsConfig={outputsConfig}
                                        errors={errors}
                                        dataNodes={dataNodes}
                                        tasksById={tasksById}
                                        onAppConfigChange={handleAppConfigChange}
                                        onInputsConfigChange={handleInputsConfigChange}
                                        onOutputsConfigChange={handleOutputsConfigChange}
                                    />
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
