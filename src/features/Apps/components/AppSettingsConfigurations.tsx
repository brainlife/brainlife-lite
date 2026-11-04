import EditFormSection from '@/components/Layout/EditFormSection';
import { AppEditApi } from '@/features/Apps/hooks/useAppEdit';
import { IAppEditConfigParam } from '@/features/Apps/AppSettings.types';
import { Button, Stack } from '@mui/material';
import AppSettingsConfigParamCard from './AppSettingsConfigParamCard';

const CONFIG_PARAM_TYPES = ['string', 'number', 'boolean', 'enum'] as const;

function AddConfigParamButtons({ onAdd }: { onAdd: (type: IAppEditConfigParam['type']) => void }) {
    return (
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {CONFIG_PARAM_TYPES.map((type) => (
                <Button
                    key={type}
                    size="medium"
                    variant="contained"
                    onClick={() => onAdd(type)}
                    sx={{ textTransform: 'capitalize' }}
                >
                    Add {type}
                </Button>
            ))}
        </Stack>
    );
}

function AppSettingsConfigurations({ editForm }: { editForm: AppEditApi }) {
    const { draft, addConfigParam, updateConfigParam, removeConfigParam, moveConfigParamUp, moveConfigParamDown } =
        editForm;
    const showAddButtonsAboveList = draft.configParams.length > 1;

    return (
        <EditFormSection
            title="Configurations"
            description="Configuration parameters shown when users run this app."
            showDivider={false}
        >
            {showAddButtonsAboveList && <AddConfigParamButtons onAdd={addConfigParam} />}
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
            <AddConfigParamButtons onAdd={addConfigParam} />
        </EditFormSection>
    );
}

export default AppSettingsConfigurations;
