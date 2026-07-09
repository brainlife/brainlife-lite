import { IAppEditConfigParam } from '@/features/Apps/AppSettings.types';
import { Stack, TextField } from '@mui/material';
import { EditFormCheckboxField, EditFormCompactField } from '@/components/EditForm/EditFormField';
import {
    advancedOptionDescription,
    applyConfigParamDisableResets,
    configParamHasDefault,
    optionalInputDescription,
    readOnlyDescription,
} from './AppSettingsConfigParamCard';

function AppSettingsConfigParamString({
    param,
    onUpdate,
}: {
    param: IAppEditConfigParam;
    onUpdate: (updates: Partial<IAppEditConfigParam>) => void;
}) {
    const defaultValue = param.default;
    const hasDefault = configParamHasDefault(param);
    const canUseAdvanced = hasDefault || !!param.optional;

    return (
        <>
            <EditFormCompactField label="Placeholder" dense>
                <TextField
                    size="small"
                    fullWidth
                    value={param.placeholder || ''}
                    onChange={(event) => onUpdate({ placeholder: event.target.value })}
                    placeholder="optional text to show inside the form element if no value is specified"
                />
            </EditFormCompactField>

            <EditFormCompactField label="Default Value" dense>
                <TextField
                    size="small"
                    fullWidth
                    multiline={!!param.multiline}
                    minRows={param.multiline ? 3 : undefined}
                    value={defaultValue ?? ''}
                    onChange={(event) =>
                        onUpdate(applyConfigParamDisableResets(param, { default: event.target.value }))
                    }
                    placeholder="(no default)"
                />
            </EditFormCompactField>

            <Stack sx={{ mb: 0.5 }}>
                <EditFormCheckboxField
                    label="Optional Input"
                    description={optionalInputDescription}
                    checked={!!param.optional}
                    onChange={(checked) => onUpdate(applyConfigParamDisableResets(param, { optional: checked }))}
                />
                <EditFormCheckboxField
                    label="Multi-line"
                    description="Allow user to enter text in multiple line"
                    checked={!!param.multiline}
                    onChange={(checked) => onUpdate({ multiline: checked })}
                />
                <EditFormCheckboxField
                    label="Advanced Option"
                    description={advancedOptionDescription}
                    checked={!!param.advanced}
                    disabled={!canUseAdvanced}
                    onChange={(checked) => onUpdate({ advanced: checked })}
                />
                <EditFormCheckboxField
                    label="Read Only"
                    description={readOnlyDescription}
                    checked={!!param.readonly}
                    disabled={!hasDefault}
                    onChange={(checked) => onUpdate({ readonly: checked })}
                />
            </Stack>
        </>
    );
}

export default AppSettingsConfigParamString;
