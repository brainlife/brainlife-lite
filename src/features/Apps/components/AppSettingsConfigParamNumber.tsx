import { IAppEditConfigParam } from '@/features/Apps/AppSettings.types';
import { Box, FormLabel, Stack, TextField } from '@mui/material';
import { useId } from 'react';
import { advancedOptionDescription, optionalInputDescription, readOnlyDescription } from './AppSettingsConfigParamCard';
import { applyConfigParamDisableResets, configParamHasDefault } from './AppSettingsConfigParamCard.helpers';
import { EditFormCheckboxField } from '@/components/Layout/EditFormField';
import { editFormDisabledInputSx } from '@/components/Layout/EditFormField.consts';

function AppSettingsConfigParamNumber({
    param,
    onUpdate,
}: {
    param: IAppEditConfigParam;
    onUpdate: (updates: Partial<IAppEditConfigParam>) => void;
}) {
    const defaultValue = param.default;
    const hasDefault = configParamHasDefault(param);
    const canUseAdvanced = hasDefault || !!param.optional;
    const isMinMaxDisabled = !!param.readonly;

    const handleDefaultChange = (raw: string) => {
        if (raw === '') {
            onUpdate(applyConfigParamDisableResets(param, { default: null }));
            return;
        }

        const parsed = Number(raw);
        if (!Number.isFinite(parsed)) {
            onUpdate(applyConfigParamDisableResets(param, { default: null }));
            return;
        }

        onUpdate({ default: parsed });
    };

    const handleMinChange = (raw: string) => {
        if (raw === '') {
            onUpdate({ min: undefined });
            return;
        }

        const parsed = Number(raw);
        if (!Number.isFinite(parsed)) {
            return;
        }

        const updates: Partial<IAppEditConfigParam> = { min: parsed };
        if (typeof param.max === 'number' && Number.isFinite(param.max) && parsed > param.max) {
            updates.max = parsed;
        }
        onUpdate(updates);
    };

    const handleMaxChange = (raw: string) => {
        if (raw === '') {
            onUpdate({ max: undefined });
            return;
        }

        const parsed = Number(raw);
        if (!Number.isFinite(parsed)) {
            return;
        }

        const updates: Partial<IAppEditConfigParam> = { max: parsed };
        if (typeof param.min === 'number' && Number.isFinite(param.min) && parsed < param.min) {
            updates.min = parsed;
        }
        onUpdate(updates);
    };

    const minInputProps = typeof param.max === 'number' && Number.isFinite(param.max) ? { max: param.max } : undefined;
    const maxInputProps = typeof param.min === 'number' && Number.isFinite(param.min) ? { min: param.min } : undefined;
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

            <FormLabel component="span">Range</FormLabel>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                <Box sx={{ flex: 1 }}>
                    <TextField
                        size="small"
                        fullWidth
                        label="Min"
                        type="number"
                        disabled={isMinMaxDisabled}
                        sx={isMinMaxDisabled ? editFormDisabledInputSx : undefined}
                        value={param.min ?? ''}
                        onChange={(event) => handleMinChange(event.target.value)}
                        slotProps={{ htmlInput: minInputProps }}
                    />
                </Box>
                <Box sx={{ flex: 1 }}>
                    <TextField
                        size="small"
                        label="Max"
                        fullWidth
                        type="number"
                        disabled={isMinMaxDisabled}
                        sx={isMinMaxDisabled ? editFormDisabledInputSx : undefined}
                        value={param.max ?? ''}
                        onChange={(event) => handleMaxChange(event.target.value)}
                        slotProps={{ htmlInput: maxInputProps }}
                    />
                </Box>
            </Stack>

            <FormLabel htmlFor={defaultId}>Default value</FormLabel>
            <TextField
                id={defaultId}
                size="small"
                fullWidth
                type="number"
                value={hasDefault ? defaultValue : ''}
                onChange={(event) => handleDefaultChange(event.target.value)}
                placeholder="(no default)"
            />

            <FormLabel component="span">Options</FormLabel>
            <Stack gap={0.5} flexWrap="wrap" direction="row">
                <EditFormCheckboxField
                    label="This is an optional Input"
                    description={optionalInputDescription}
                    checked={!!param.optional}
                    onChange={(checked) => onUpdate(applyConfigParamDisableResets(param, { optional: checked }))}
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
                    onChange={(checked) =>
                        onUpdate(checked ? { readonly: true, min: undefined, max: undefined } : { readonly: false })
                    }
                />
            </Stack>
        </Box>
    );
}

export default AppSettingsConfigParamNumber;
