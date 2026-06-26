import { IAppEditConfigParam } from '@/features/Apps/AppSettings.types';
import { Box, Stack, TextField } from '@mui/material';
import {
    advancedOptionDescription,
    applyConfigParamDisableResets,
    configParamHasDefault,
    optionalInputDescription,
    readOnlyDescription,
} from './AppSettingsConfigParamCard';
import { AppSettingsCheckboxField, AppSettingsFormField, disabledInputSx } from './AppSettingsFormField';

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

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mb: 0.5 }}>
                <Box sx={{ flex: 1 }}>
                    <AppSettingsFormField label="Min" dense disabled={isMinMaxDisabled}>
                        <TextField
                            size="small"
                            fullWidth
                            type="number"
                            disabled={isMinMaxDisabled}
                            sx={isMinMaxDisabled ? disabledInputSx : undefined}
                            value={param.min ?? ''}
                            onChange={(event) => handleMinChange(event.target.value)}
                            slotProps={{ htmlInput: minInputProps }}
                        />
                    </AppSettingsFormField>
                </Box>
                <Box sx={{ flex: 1 }}>
                    <AppSettingsFormField label="Max" dense disabled={isMinMaxDisabled}>
                        <TextField
                            size="small"
                            fullWidth
                            type="number"
                            disabled={isMinMaxDisabled}
                            sx={isMinMaxDisabled ? disabledInputSx : undefined}
                            value={param.max ?? ''}
                            onChange={(event) => handleMaxChange(event.target.value)}
                            slotProps={{ htmlInput: maxInputProps }}
                        />
                    </AppSettingsFormField>
                </Box>
            </Stack>

            <AppSettingsFormField label="Default Value" dense>
                <TextField
                    size="small"
                    fullWidth
                    type="number"
                    value={hasDefault ? defaultValue : ''}
                    onChange={(event) => handleDefaultChange(event.target.value)}
                    placeholder="(no default)"
                />
            </AppSettingsFormField>

            <Stack sx={{ mb: 0.5 }}>
                <AppSettingsCheckboxField
                    label="Optional Input"
                    description={optionalInputDescription}
                    checked={!!param.optional}
                    onChange={(checked) => onUpdate(applyConfigParamDisableResets(param, { optional: checked }))}
                />
                <AppSettingsCheckboxField
                    label="Advanced Option"
                    description={advancedOptionDescription}
                    checked={!!param.advanced}
                    disabled={!canUseAdvanced}
                    onChange={(checked) => onUpdate({ advanced: checked })}
                />
                <AppSettingsCheckboxField
                    label="Read Only"
                    description={readOnlyDescription}
                    checked={!!param.readonly}
                    disabled={!hasDefault}
                    onChange={(checked) =>
                        onUpdate(checked ? { readonly: true, min: undefined, max: undefined } : { readonly: false })
                    }
                />
            </Stack>
        </>
    );
}

export default AppSettingsConfigParamNumber;
