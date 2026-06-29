import { AppEditFormApi } from '@/features/Apps/hooks/useAppEditForm';
import { Box, Button, Stack } from '@mui/material';
import AppSettingsConfigParamCard from './AppSettingsConfigParamCard';
import AppSettingsSection from './AppSettingsSection';

function AppSettingsConfigurations({ editForm }: { editForm: AppEditFormApi }) {
    const { draft, addConfigParam, updateConfigParam, removeConfigParam, moveConfigParamUp, moveConfigParamDown } =
        editForm;

    return (
        <AppSettingsSection
            title="Configurations"
            description="Configuration parameters shown when users run this app."
        >
            <Box sx={{ width: '100%', maxWidth: 900 }}>
                {draft.configParams.map((param, index) => (
                    <AppSettingsConfigParamCard
                        key={param.pid}
                        param={param}
                        index={index}
                        totalCount={draft.configParams.length}
                        onUpdate={(updates) => updateConfigParam(param.pid, updates)}
                        onRemove={() => removeConfigParam(param.pid)}
                        onMoveUp={() => moveConfigParamUp(param.pid)}
                        onMoveDown={() => moveConfigParamDown(param.pid)}
                    />
                ))}

                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                    {(['string', 'number', 'boolean', 'enum'] as const).map((type) => (
                        <Button
                            key={type}
                            size="small"
                            variant="outlined"
                            onClick={() => addConfigParam(type)}
                            sx={{ textTransform: 'capitalize' }}
                        >
                            Add {type}
                        </Button>
                    ))}
                </Stack>
            </Box>
        </AppSettingsSection>
    );
}

export default AppSettingsConfigurations;
