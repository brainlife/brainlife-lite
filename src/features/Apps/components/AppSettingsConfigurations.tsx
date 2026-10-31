import EditFormSection from '@/components/Layout/EditFormSection';
import { AppEditApi } from '@/features/Apps/hooks/useAppEdit';
import { Button, Stack } from '@mui/material';
import AppSettingsConfigParamCard from './AppSettingsConfigParamCard';

function AppSettingsConfigurations({ editForm }: { editForm: AppEditApi }) {
    const { draft, addConfigParam, updateConfigParam, removeConfigParam, moveConfigParamUp, moveConfigParamDown } =
        editForm;

    return (
        <EditFormSection
            title="Configurations"
            description="Configuration parameters shown when users run this app."
            showDivider={false}
        >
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

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {(['string', 'number', 'boolean', 'enum'] as const).map((type) => (
                    <Button
                        key={type}
                        size="medium"
                        variant="contained"
                        onClick={() => addConfigParam(type)}
                        sx={{ textTransform: 'capitalize' }}
                    >
                        Add {type}
                    </Button>
                ))}
            </Stack>
        </EditFormSection>
    );
}

export default AppSettingsConfigurations;
