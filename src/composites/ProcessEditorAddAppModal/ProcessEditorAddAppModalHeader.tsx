import { Box, DialogTitle, IconButton, Paper, Step, StepLabel, Stepper, Typography } from '@mui/material';
import { XIcon } from 'lucide-react';
import { processEditorAddAppSteps } from './ProcessEditorAddAppModal.types';

type ProcessEditorAddAppModalHeaderProps = {
    activeStepIndex: number;
    onClose: () => void;
};

function ProcessEditorAddAppModalHeader({ activeStepIndex, onClose }: ProcessEditorAddAppModalHeaderProps) {
    return (
        <DialogTitle sx={{ mx: { '@': '2rem', '@lg': '3rem', padding: '2rem 1rem 1rem 1rem' } }}>
            <Paper elevation={0} sx={{ bgcolor: 'background.paper', px: 2, py: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6" color="primary">
                        Run App on Data
                    </Typography>
                    <IconButton onClick={onClose} color="error">
                        <XIcon size={24} />
                    </IconButton>
                </Box>
                <Stepper activeStep={activeStepIndex} sx={{ marginTop: '0.5rem' }}>
                    {processEditorAddAppSteps.map((step) => (
                        <Step key={step.key}>
                            <StepLabel>{step.label}</StepLabel>
                        </Step>
                    ))}
                </Stepper>
            </Paper>
        </DialogTitle>
    );
}

export default ProcessEditorAddAppModalHeader;
