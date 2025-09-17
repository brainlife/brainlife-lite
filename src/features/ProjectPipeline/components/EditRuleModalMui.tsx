import { IRule } from '@/models/Pipeline.model';
import { Box, Dialog, DialogTitle, IconButton, Slide, Tab, Tabs, Typography } from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import { XIcon } from 'lucide-react';
import { forwardRef, useCallback, useState } from 'react';
import EditRuleModalConfigureRuleMui from './EditRuleModalConfigureRuleMui';
import { useQuery } from '@tanstack/react-query';
import { appQueries } from '@/hooks/appQueries';
import { getId } from '@/utils/common';

const Transition = forwardRef(function Transition(
    props: TransitionProps & {
        children: React.ReactElement<unknown>;
    },
    ref: React.Ref<unknown>
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

enum TWizardStep {
    CONFIGURE_SETTINGS = 'CONFIGURE_SETTINGS',
    CONFIGURE_INPUTS = 'CONFIGURE_INPUTS',
    CONFIGURE_OUTPUTS = 'CONFIGURE_OUTPUTS',
}

const tabs = [
    { key: TWizardStep.CONFIGURE_SETTINGS, label: 'Settings' },
    { key: TWizardStep.CONFIGURE_INPUTS, label: 'Inputs' },
    { key: TWizardStep.CONFIGURE_OUTPUTS, label: 'Outputs' },
];

function EditRuleModalMui({
    isOpen,
    onClose,
    rule,
}: {
    isOpen: boolean;
    onClose: () => void;
    rule: IRule | undefined;
}) {
    const { data } = useQuery(appQueries.detail(getId(rule?.app)));

    const [currentStep, setCurrentStep] = useState<TWizardStep>(TWizardStep.CONFIGURE_SETTINGS);
    const currentStepIndex = tabs.findIndex((tab) => tab.key === currentStep);

    const handleClose = useCallback(() => {
        setCurrentStep(TWizardStep.CONFIGURE_SETTINGS);
        onClose();
    }, [onClose]);

    const handleTabChange = useCallback((_event: React.SyntheticEvent, newValue: number) => {
        setCurrentStep(tabs[newValue].key);
    }, []);

    if (!rule || !data) {
        return null;
    }

    return (
        <Dialog
            open={isOpen}
            onClose={handleClose}
            fullScreen
            slots={{ transition: Transition }}
            sx={{
                '& .MuiDialog-paper': {
                    padding: 0,
                },
            }}
        >
            <DialogTitle sx={{ px: 3, py: 2, borderBottom: 1, borderColor: 'divider' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6">Edit Rule: {data?.name}</Typography>
                    <IconButton onClick={handleClose} color="error">
                        <XIcon size={24} />
                    </IconButton>
                </Box>
                <Tabs value={currentStepIndex} onChange={handleTabChange} sx={{ mt: 2 }} variant="fullWidth">
                    {tabs.map((tab) => (
                        <Tab key={tab.key} label={tab.label} />
                    ))}
                </Tabs>
            </DialogTitle>
            <Box sx={{ flex: 1, overflow: 'auto' }}>
                <EditRuleModalConfigureRuleMui
                    onClose={handleClose}
                    app={data || undefined}
                    rule={rule}
                    currentStep={currentStep}
                />
            </Box>
        </Dialog>
    );
}

export default EditRuleModalMui;
