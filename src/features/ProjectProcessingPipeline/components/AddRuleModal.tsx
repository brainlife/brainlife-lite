import { useAuth } from '@/app/AuthContext';
import AddRuleModalSelectApp from '@/composites/AppsPicker/AddRuleModalSelectApp';
import { IApp } from '@/domains/app/App.model';
import {
    Box,
    Dialog,
    DialogTitle,
    IconButton,
    Paper,
    Slide,
    Step,
    StepLabel,
    Stepper,
    Typography,
} from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import { XIcon } from 'lucide-react';
import { forwardRef } from 'react';
import useAddRuleForm from '../hooks/useAddRuleForm';
import { steps, TWizardStep } from '../hooks/useAddRuleForm';
import AddRuleModalConfigure from './AddRuleModalConfigure';

const Transition = forwardRef(function Transition(
    props: TransitionProps & {
        children: React.ReactElement<unknown>;
    },
    ref: React.Ref<unknown>
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

function AddRuleModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const { auth } = useAuth();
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
                                Add New Automation to Pipeline
                            </Typography>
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
                    </Paper>
                </DialogTitle>
                {currentStep === TWizardStep.SELECT_APP ? (
                    <AddRuleModalSelectApp
                        userId={auth.payload.sub?.toString()}
                        onClose={handleClose}
                        onNext={handleAppSelected}
                    />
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
            </Box>
        </Dialog>
    );
}

export default AddRuleModal;
