import { EditFormCheckboxField } from '@/components/Layout/EditFormField';
import { IAppEditConfigParam } from '@/features/Apps/AppSettings.types';
import { Box, FormLabel, MenuItem, Stack, TextField } from '@mui/material';
import { useId } from 'react';
import { advancedOptionDescription, readOnlyDescription } from './AppSettingsConfigParamCard';

function AppSettingsConfigParamBoolean({
    param,
    onUpdate,
}: {
    param: IAppEditConfigParam;
    onUpdate: (updates: Partial<IAppEditConfigParam>) => void;
}) {
    const defaultId = useId();

    return (
        <Box sx={{ display: 'contents' }}>
            <FormLabel htmlFor={defaultId}>Default value</FormLabel>
            <TextField
                id={defaultId}
                size="small"
                fullWidth
                select
                value={param.default === true ? 'true' : 'false'}
                onChange={(event) => onUpdate({ default: event.target.value === 'true' })}
            >
                <MenuItem value="true">true</MenuItem>
                <MenuItem value="false">false</MenuItem>
            </TextField>

            <FormLabel component="span">Options</FormLabel>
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
        </Box>
    );
}

export default AppSettingsConfigParamBoolean;
