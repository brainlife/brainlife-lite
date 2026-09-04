import { IApp } from '@/models/App.model';
import { Box, Dialog, DialogTitle, IconButton, Slide, Step, StepLabel, Stepper, Typography } from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import { XIcon } from 'lucide-react';
import { forwardRef } from 'react';
import useAddRuleForm from '../hooks/useAddRuleForm';
import { steps, TWizardStep } from './AddRuleModal.types';
import AddRuleModalConfigure from './AddRuleModalConfigure';
import AddRuleModalSelectApp from './AddRuleModalSelectApp';

const Transition = forwardRef(function Transition(
    props: TransitionProps & {
        children: React.ReactElement<unknown>;
    },
    ref: React.Ref<unknown>
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

function AddRuleModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const {
        currentStep,
        currentStepIndex,
        selectedApp,
        formik,
        isPending,
        handleClose,
        handleNext,
        handleBack,
        handleAppSelected,
    } = useAddRuleForm({ onClose });

    return (
        <Dialog open={isOpen} onClose={handleClose} fullScreen slots={{ transition: Transition }}>
            <DialogTitle sx={{ padding: '1rem 6rem 0.5rem 6rem', borderBottom: '1px solid', borderColor: 'divider' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6">Add New Automation to Pipeline</Typography>
                    <IconButton onClick={handleClose} color="error">
                        <XIcon size={24} />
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
            {currentStep === TWizardStep.SELECT_APP ? (
                <AddRuleModalSelectApp onClose={handleClose} onNext={handleAppSelected} />
            ) : (
                <AddRuleModalConfigure
                    formik={formik}
                    isPending={isPending}
                    onBack={handleBack}
                    selectedApp={selectedApp as IApp}
                    onNext={handleNext}
                    currentStep={currentStep}
                />
            )}
        </Dialog>
    );
}

export default AddRuleModal;
