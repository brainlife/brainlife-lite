import { IAppEditConfigParam } from '@/features/Apps/AppSettings.types';
import { Divider, MenuItem, Stack, TextField } from '@mui/material';
import { AppSettingsCheckboxField, AppSettingsFormField } from './AppSettingsFormField';
import { advancedOptionDescription, readOnlyDescription } from './AppSettingsConfigParamCard';

function AppSettingsConfigParamBoolean({
    param,
    onUpdate,
}: {
    param: IAppEditConfigParam;
    onUpdate: (updates: Partial<IAppEditConfigParam>) => void;
}) {
    return (
        <>
            <AppSettingsFormField label="Default Value" dense>
                <TextField
                    size="small"
                    fullWidth
                    select
                    value={param.default === true ? 'true' : 'false'}
                    onChange={(event) => onUpdate({ default: event.target.value === 'true' })}
                >
                    <MenuItem value="true">true</MenuItem>
                    <MenuItem value="false">false</MenuItem>
                </TextField>
            </AppSettingsFormField>

            <Divider sx={{ mt: 1.5, mb: 1.5 }} />
            <Stack sx={{ mb: 0.5 }}>
                <AppSettingsCheckboxField
                    label="Advanced Option"
                    description={advancedOptionDescription}
                    checked={!!param.advanced}
                    onChange={(checked) => onUpdate({ advanced: checked })}
                />
                <AppSettingsCheckboxField
                    label="Read Only"
                    description={readOnlyDescription}
                    checked={!!param.readonly}
                    onChange={(checked) => onUpdate({ readonly: checked })}
                />
            </Stack>
        </>
    );
}

export default AppSettingsConfigParamBoolean;
