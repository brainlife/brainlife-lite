import { EditFormCheckboxField, EditFormField } from '@/components/EditForm/EditFormField';
import { IAppEditConfigParam } from '@/features/Apps/AppSettings.types';
import { MenuItem, Stack, TextField } from '@mui/material';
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
            <EditFormField label="Default Value" dense>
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
            </EditFormField>

            <Stack sx={{ mb: 0.5 }}>
                <EditFormCheckboxField
                    label="Read Only"
                    description={readOnlyDescription}
                    checked={!!param.readonly}
                    onChange={(checked) => onUpdate({ readonly: checked })}
                />
                <EditFormCheckboxField
                    label="Advanced Option"
                    description={advancedOptionDescription}
                    checked={!!param.advanced}
                    onChange={(checked) => onUpdate({ advanced: checked })}
                />
            </Stack>
        </>
    );
}

export default AppSettingsConfigParamBoolean;
