import { IAppEditConfigParam } from '@/features/Apps/AppSettings.types';
import { Divider, Stack, TextField } from '@mui/material';
import { AppSettingsCheckboxField, AppSettingsFormField } from './AppSettingsFormField';
import { advancedOptionDescription, optionalInputDescription } from './AppSettingsConfigParamCard';

function AppSettingsConfigParamString({
    param,
    onUpdate,
}: {
    param: IAppEditConfigParam;
    onUpdate: (updates: Partial<IAppEditConfigParam>) => void;
}) {
    const defaultValue = param.default;
    const hasDefault = defaultValue !== '' && defaultValue !== null && defaultValue !== undefined;

    return (
        <>
            <AppSettingsFormField label="Placeholder" dense>
                <TextField
                    size="small"
                    fullWidth
                    value={param.placeholder || ''}
                    onChange={(event) => onUpdate({ placeholder: event.target.value })}
                    placeholder="optional text to show inside the form element if no value is specified"
                />
            </AppSettingsFormField>

            <AppSettingsFormField label="Default Value" dense>
                <TextField
                    size="small"
                    fullWidth
                    value={defaultValue ?? ''}
                    onChange={(event) => onUpdate({ default: event.target.value })}
                    placeholder="(no default)"
                />
            </AppSettingsFormField>

            <Divider sx={{ mt: 1.5, mb: 1.5 }} />
            <Stack sx={{ mb: 0.5 }}>
                <AppSettingsCheckboxField
                    label="Optional Input"
                    description={optionalInputDescription}
                    checked={!!param.optional}
                    onChange={(checked) => onUpdate({ optional: checked })}
                />
                <AppSettingsCheckboxField
                    label="Multi-line"
                    description="Allow user to enter text in multiple line"
                    checked={!!param.multiline}
                    onChange={(checked) => onUpdate({ multiline: checked })}
                />
                {(param.optional || hasDefault) && (
                    <AppSettingsCheckboxField
                        label="Advanced Option"
                        description={advancedOptionDescription}
                        checked={!!param.advanced}
                        onChange={(checked) => onUpdate({ advanced: checked })}
                    />
                )}
            </Stack>
        </>
    );
}

export default AppSettingsConfigParamString;
