import { IApp } from '@/models/App.model';
import { Box, Dialog, DialogTitle, IconButton, Slide, Step, StepLabel, Stepper, Typography } from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import { XIcon } from 'lucide-react';
import { forwardRef, useCallback, useState } from 'react';
import AddAppModalConfigure from './AddAppModalConfigure';
import { TAppWizardStep, steps } from './AddAppModal.types';
import AddAppModalSelectApp from './AddAppModalSelectApp';

const Transition = forwardRef(function Transition(
    props: TransitionProps & {
        children: React.ReactElement<unknown>;
    },
    ref: React.Ref<unknown>
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

function AddAppModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const [currentStep, setCurrentStep] = useState<TAppWizardStep>(TAppWizardStep.SELECT_APP);
    const [selectedApp, setSelectedApp] = useState<IApp>();

    const currentStepIndex = steps.findIndex((step) => step.key === currentStep);

    const handleClose = useCallback(() => {
        setCurrentStep(TAppWizardStep.SELECT_APP);
        setSelectedApp(undefined);
        onClose();
    }, [onClose]);

    const handleNext = useCallback(() => {
        const nextIndex = currentStepIndex + 1;
        if (nextIndex < steps.length) {
            setCurrentStep(steps[nextIndex].key);
        }
    }, [currentStepIndex]);

    const handleBack = useCallback(() => {
        const prevIndex = currentStepIndex - 1;
        if (prevIndex >= 0) {
            setCurrentStep(steps[prevIndex].key);
        }
    }, [currentStepIndex]);

    const handleAppSelected = useCallback((app: IApp) => {
        setSelectedApp(app);
        setCurrentStep(TAppWizardStep.CONFIGURE_SETTINGS);
    }, []);

    return (
        <Dialog open={isOpen} onClose={handleClose} fullScreen slots={{ transition: Transition }}>
            <DialogTitle sx={{ padding: '1rem 4rem 0.5rem 4rem' }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                    <Typography variant="h6">Add App to Playground</Typography>
                    <IconButton onClick={handleClose} color="error">
                        <XIcon size={20} />
                    </IconButton>
                </Box>
                <Stepper activeStep={currentStepIndex} sx={{ marginTop: '0.5rem' }}>
                    {steps.map((step) => (
                        <Step key={step.key}>
                            <StepLabel>{step.label}</StepLabel>
                        </Step>
                    ))}
                </Stepper>
            </DialogTitle>
            {currentStep === TAppWizardStep.SELECT_APP ? (
                <AddAppModalSelectApp onClose={handleClose} onNext={handleAppSelected} />
            ) : (
                <AddAppModalConfigure
                    onBack={handleBack}
                    onClose={handleClose}
                    selectedApp={selectedApp as IApp}
                    onNext={handleNext}
                    currentStep={currentStep}
                />
            )}
        </Dialog>
    );
}

export default AddAppModal;
