import { AppEditFormApi } from '@/features/Apps/hooks/useAppEditForm';
import { Box } from '@mui/material';
import AppSettingsConfigurations from './AppSettingsConfigurations';
import AppSettingsDetails from './AppSettingsDetails';
import AppSettingsFooter from './AppSettingsFooter';
import AppSettingsInputs from './AppSettingsInputs';
import AppSettingsNav, { AppSettingsSection } from './AppSettingsNav';
import AppSettingsOutputs from './AppSettingsOutputs';

function AppSettingsContent({
    editForm,
    activeSection,
    onSectionChange,
    onCancel,
    onSubmit,
    isSubmitting,
    submitLabel = 'Submit',
}: {
    editForm: AppEditFormApi;
    activeSection: AppSettingsSection;
    onSectionChange: (section: AppSettingsSection) => void;
    onCancel: () => void;
    onSubmit: () => void;
    isSubmitting: boolean;
    submitLabel?: string;
}) {
    const numInputs = editForm.draft.inputs.length;
    const numOutputs = editForm.draft.outputs.length;
    const numConfigurations = editForm.draft.configParams.length;

    return (
        <Box
            sx={{
                display: 'flex',
                gap: { xs: 3, md: 8 },
                alignItems: 'flex-start',
                flexDirection: { xs: 'column', md: 'row' },
            }}
        >
            <AppSettingsNav
                activeSection={activeSection}
                numInputs={numInputs}
                numOutputs={numOutputs}
                numConfigurations={numConfigurations}
                onSectionChange={onSectionChange}
            />

            <Box sx={{ flex: 1, minWidth: 0 }}>
                {activeSection === 'details' && <AppSettingsDetails editForm={editForm} />}
                {activeSection === 'configurations' && <AppSettingsConfigurations editForm={editForm} />}
                {activeSection === 'inputs' && <AppSettingsInputs editForm={editForm} />}
                {activeSection === 'outputs' && <AppSettingsOutputs editForm={editForm} />}

                <AppSettingsFooter
                    onCancel={onCancel}
                    onSubmit={onSubmit}
                    isSubmitting={isSubmitting}
                    submitLabel={submitLabel}
                />
            </Box>
        </Box>
    );
}

export default AppSettingsContent;
