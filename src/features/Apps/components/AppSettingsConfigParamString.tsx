import { EditFormCheckboxField } from '@/components/Layout/EditFormField';
import { IAppEditConfigParam } from '@/features/Apps/AppSettings.types';
import { Box, FormLabel, TextField } from '@mui/material';
import { useId } from 'react';
import { advancedOptionDescription, optionalInputDescription, readOnlyDescription } from './AppSettingsConfigParamCard';
import { applyConfigParamDisableResets, configParamHasDefault } from './AppSettingsConfigParamCard.helpers';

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
    const placeholderId = useId();
    const defaultId = useId();

    return (
        <Box sx={{ display: 'contents' }}>
            <FormLabel htmlFor={placeholderId}>Placeholder</FormLabel>
            <TextField
                id={placeholderId}
                size="small"
                fullWidth
                value={param.placeholder || ''}
                onChange={(event) => onUpdate({ placeholder: event.target.value })}
                placeholder="optional text to show inside the form element if no value is specified"
            />

            <FormLabel htmlFor={defaultId}>Default value</FormLabel>
            <TextField
                id={defaultId}
                size="small"
                fullWidth
                multiline={!!param.multiline}
                minRows={param.multiline ? 3 : undefined}
                value={defaultValue ?? ''}
                onChange={(event) => onUpdate(applyConfigParamDisableResets(param, { default: event.target.value }))}
                placeholder="(no default)"
            />

            <FormLabel component="span">Options</FormLabel>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', columnGap: 1 }}>
                <EditFormCheckboxField
                    label="This is an optional Input"
                    description={optionalInputDescription}
                    checked={!!param.optional}
                    onChange={(checked) => onUpdate(applyConfigParamDisableResets(param, { optional: checked }))}
                />
                <EditFormCheckboxField
                    label="This is a multi-line input"
                    description="Allow user to enter text in multiple line"
                    checked={!!param.multiline}
                    onChange={(checked) => onUpdate({ multiline: checked })}
                />
                <EditFormCheckboxField
                    label="This is an advanced option"
                    description={advancedOptionDescription}
                    checked={!!param.advanced}
                    disabled={!canUseAdvanced}
                    onChange={(checked) => onUpdate({ advanced: checked })}
                />
                <EditFormCheckboxField
                    label="This is read-only"
                    description={readOnlyDescription}
                    checked={!!param.readonly}
                    disabled={!hasDefault}
                    onChange={(checked) => onUpdate({ readonly: checked })}
                />
            </Box>
        </Box>
    );
}

export default AppSettingsConfigParamString;
