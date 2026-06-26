import { IAppEditConfigParam } from '@/features/Apps/AppSettings.types';
import { Box, Divider, Stack, TextField } from '@mui/material';
import { AppSettingsCheckboxField, AppSettingsFormField } from './AppSettingsFormField';
import { advancedOptionDescription, optionalInputDescription, readOnlyDescription } from './AppSettingsConfigParamCard';

function AppSettingsConfigParamNumber({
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
            {!param.readonly && (
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mb: 0.5 }}>
                    <Box sx={{ flex: 1 }}>
                        <AppSettingsFormField label="Min" dense>
                            <TextField
                                size="small"
                                fullWidth
                                type="number"
                                value={param.min ?? ''}
                                onChange={(event) =>
                                    onUpdate({
                                        min: event.target.value === '' ? undefined : Number(event.target.value),
                                    })
                                }
                            />
                        </AppSettingsFormField>
                    </Box>
                    <Box sx={{ flex: 1 }}>
                        <AppSettingsFormField label="Max" dense>
                            <TextField
                                size="small"
                                fullWidth
                                type="number"
                                value={param.max ?? ''}
                                onChange={(event) =>
                                    onUpdate({
                                        max: event.target.value === '' ? undefined : Number(event.target.value),
                                    })
                                }
                            />
                        </AppSettingsFormField>
                    </Box>
                </Stack>
            )}

            <AppSettingsFormField label="Default Value" dense>
                <TextField
                    size="small"
                    fullWidth
                    type="number"
                    value={defaultValue ?? ''}
                    onChange={(event) =>
                        onUpdate({
                            default: event.target.value === '' ? null : Number(event.target.value),
                        })
                    }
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
                {(param.optional || hasDefault) && (
                    <AppSettingsCheckboxField
                        label="Advanced Option"
                        description={advancedOptionDescription}
                        checked={!!param.advanced}
                        onChange={(checked) => onUpdate({ advanced: checked })}
                    />
                )}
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

export default AppSettingsConfigParamNumber;
