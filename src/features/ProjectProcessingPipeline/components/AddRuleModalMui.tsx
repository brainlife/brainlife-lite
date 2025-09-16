import { IApp } from '@/models/App.model';
import { AppBar, Box, Dialog, IconButton, Stepper, Step, StepLabel, Toolbar, Typography } from '@mui/material';
import { useCallback, useState } from 'react';
import AddRuleModalSelectAppMui from './AddRuleModalSelectAppMui';
import AddRuleModalConfigureRuleMui from './AddRuleModalConfigureRuleMui';
import { XIcon } from 'lucide-react';

const steps = ['Select App to use', 'Specify App Configurations'];

function AddRuleModalMui({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const [activeStep, setActiveStep] = useState(0);
    const [selectedApp, setSelectedApp] = useState<IApp>();

    const handleClose = useCallback(() => {
        setActiveStep(0);
        setSelectedApp(undefined);
        onClose();
    }, [onClose]);

    const handleMoveFromSelect = useCallback((app: IApp) => {
        setSelectedApp(app);
        setActiveStep(1);
    }, []);

    const handleBackToSelectPhase = () => {
        setActiveStep(0);
        setSelectedApp(undefined);
    };

    return (
        <Dialog fullScreen open={isOpen} onClose={handleClose}>
            <AppBar sx={{ position: 'relative' }}>
                <Toolbar>
                    <Typography sx={{ ml: 2, flex: 1 }} variant="h6" component="div">
                        Add App to Pipeline
                    </Typography>
                    <IconButton edge="start" color="inherit" onClick={handleClose} aria-label="close">
                        <XIcon />
                    </IconButton>
                </Toolbar>
            </AppBar>

            <Box sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
                <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                    {steps.map((label) => (
                        <Step key={label}>
                            <StepLabel>{label}</StepLabel>
                        </Step>
                    ))}
                </Stepper>

                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    {activeStep === 0 ? (
                        <AddRuleModalSelectAppMui onClose={handleClose} onNext={handleMoveFromSelect} />
                    ) : (
                        <AddRuleModalConfigureRuleMui
                            onBack={handleBackToSelectPhase}
                            onClose={handleClose}
                            selectedApp={selectedApp as IApp}
                        />
                    )}
                </Box>
            </Box>
        </Dialog>
    );
}

export default AddRuleModalMui;
