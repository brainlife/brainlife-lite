import { IApp } from '@/models/App.model';
import { Avatar, Box, Chip, DialogContent, Typography } from '@mui/material';
import AddRuleModalConfigureRuleFormMui from './AddRuleModalConfigureRuleFormMui';

enum TWizardStep {
    SELECT_APP = 'SELECT_APP',
    CONFIGURE_SETTINGS = 'CONFIGURE_SETTINGS',
    CONFIGURE_INPUTS = 'CONFIGURE_INPUTS',
    CONFIGURE_OUTPUTS = 'CONFIGURE_OUTPUTS',
}

function AddRuleModalConfigureRuleMui({
    onBack,
    selectedApp,
    onClose,
    onNext,
    currentStep,
}: {
    onBack: () => void;
    selectedApp: IApp;
    onClose: () => void;
    onNext: () => void;
    currentStep: TWizardStep;
}) {
    return (
        <DialogContent
            sx={{
                py: 0,
                mb: 0,
                mx: '2rem',
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            <Box sx={{ width: '100%', display: 'flex', alignItems: 'flex-start' }}>
                <Avatar sx={{ mr: 2, width: '40px', height: '40px' }} src={selectedApp.avatar} />
                <Box>
                    <Typography variant="h6" sx={{ whiteSpace: 'break-spaces' }}>
                        {selectedApp?.name || ''}
                        {selectedApp?.github && (
                            <Chip
                                label={selectedApp?.github}
                                size="small"
                                sx={{ borderRadius: '4px', ml: 1, fontSize: '0.875rem' }}
                            />
                        )}
                        {selectedApp?.github_branch && (
                            <Chip
                                label={selectedApp?.github_branch}
                                size="small"
                                sx={{ borderRadius: '4px', ml: 1, fontSize: '0.875rem' }}
                            />
                        )}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {selectedApp?.desc_override || selectedApp?.desc || 'No description'}
                    </Typography>
                </Box>
            </Box>
            <AddRuleModalConfigureRuleFormMui
                selectedApp={selectedApp}
                onBack={onBack}
                onClose={onClose}
                onNext={onNext}
                currentStep={currentStep}
            />
        </DialogContent>
    );
}

export default AddRuleModalConfigureRuleMui;
