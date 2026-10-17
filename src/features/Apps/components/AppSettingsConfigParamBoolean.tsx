import { EditFormCheckboxField, EditFormField } from '@/components/Layout/EditFormField';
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
            <TextField
                size="small"
                fullWidth
                label="Default Value"
                sx={{ mb: 1 }}
                select
                value={param.default === true ? 'true' : 'false'}
                onChange={(event) => onUpdate({ default: event.target.value === 'true' })}
            >
                <MenuItem value="true">true</MenuItem>
                <MenuItem value="false">false</MenuItem>
            </TextField>

            <Stack gap={0.5} flexWrap="wrap" direction="row">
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
