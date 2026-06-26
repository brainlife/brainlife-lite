import { IAppEditConfigParam } from '@/features/Apps/AppSettings.types';
import { Box, Button, Divider, IconButton, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { Plus, Trash2 } from 'lucide-react';
import { ReactNode } from 'react';
import { AppSettingsCheckboxField, AppSettingsFormField } from './AppSettingsFormField';
import { advancedOptionDescription, optionalInputDescription, readOnlyDescription } from './AppSettingsConfigParamCard';

function EnumOptionField({ label, children }: { label: string; children: ReactNode }) {
    return (
        <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
                variant="caption"
                fontWeight={600}
                color="text.secondary"
                sx={{
                    display: { xs: 'block', md: 'none' },
                    mb: 0.5,
                    textTransform: 'uppercase',
                    letterSpacing: 0.4,
                }}
            >
                {label}
            </Typography>
            {children}
        </Box>
    );
}

function AppSettingsConfigParamEnum({
    param,
    onUpdate,
}: {
    param: IAppEditConfigParam;
    onUpdate: (updates: Partial<IAppEditConfigParam>) => void;
}) {
    const defaultValue = param.default;
    const hasDefault = defaultValue !== '' && defaultValue !== null && defaultValue !== undefined;
    const options = param.options || [];

    const updateOption = (optionIndex: number, updates: Partial<(typeof options)[number]>) => {
        const nextOptions = [...options];
        nextOptions[optionIndex] = { ...nextOptions[optionIndex], ...updates };
        onUpdate({ options: nextOptions });
    };

    const removeOption = (optionIndex: number) => {
        const removedValue = options[optionIndex]?.value;
        const nextOptions = options.filter((_, index) => index !== optionIndex);
        const updates: Partial<IAppEditConfigParam> = { options: nextOptions };
        if (param.default === removedValue) {
            updates.default = '';
        }
        onUpdate(updates);
    };

    return (
        <>
            <Typography
                variant="caption"
                fontWeight={600}
                color="text.secondary"
                sx={{ display: 'block', mb: 1, textTransform: 'uppercase', letterSpacing: 0.4 }}
            >
                Options
            </Typography>

            {options.length > 0 && (
                <Stack direction="row" spacing={1} sx={{ display: { xs: 'none', md: 'flex' }, mb: 0.75, pr: 4.5 }}>
                    {['Label', 'Description', 'Value'].map((columnLabel) => (
                        <Typography
                            key={columnLabel}
                            variant="caption"
                            fontWeight={600}
                            color="text.secondary"
                            sx={{ flex: 1, textTransform: 'uppercase', letterSpacing: 0.4 }}
                        >
                            {columnLabel}
                        </Typography>
                    ))}
                </Stack>
            )}

            <Stack spacing={0.75}>
                {options.map((option, optionIndex) => (
                    <Stack
                        key={optionIndex}
                        direction={{ xs: 'column', md: 'row' }}
                        spacing={{ xs: 1, md: 0 }}
                        alignItems={{ xs: 'stretch', md: 'center' }}
                        sx={{ gap: { md: 1 } }}
                    >
                        <EnumOptionField label="Label">
                            <TextField
                                size="small"
                                margin="none"
                                fullWidth
                                value={option.label}
                                onChange={(event) => updateOption(optionIndex, { label: event.target.value })}
                            />
                        </EnumOptionField>
                        <EnumOptionField label="Description">
                            <TextField
                                size="small"
                                margin="none"
                                fullWidth
                                value={option.desc}
                                onChange={(event) => updateOption(optionIndex, { desc: event.target.value })}
                            />
                        </EnumOptionField>
                        <EnumOptionField label="Value">
                            <TextField
                                size="small"
                                margin="none"
                                fullWidth
                                value={option.value}
                                onChange={(event) => updateOption(optionIndex, { value: event.target.value })}
                            />
                        </EnumOptionField>
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                flexShrink: 0,
                                alignSelf: { xs: 'flex-end', md: 'center' },
                            }}
                        >
                            <IconButton
                                size="small"
                                color="error"
                                onClick={() => removeOption(optionIndex)}
                                aria-label="remove option"
                            >
                                <Trash2 size={15} />
                            </IconButton>
                        </Box>
                    </Stack>
                ))}
            </Stack>

            <Button
                size="small"
                variant="outlined"
                startIcon={<Plus size={14} />}
                onClick={() => onUpdate({ options: [...options, { desc: '', label: '', value: '' }] })}
                sx={{ mt: 1.5, mb: 1.5 }}
            >
                Add option
            </Button>

            {options.length > 0 && (
                <AppSettingsFormField label="Default value" dense>
                    <TextField
                        size="small"
                        fullWidth
                        select
                        value={(param.default as string) || ''}
                        onChange={(event) => onUpdate({ default: event.target.value })}
                    >
                        <MenuItem value="">(no default)</MenuItem>
                        {options.map((option) => (
                            <MenuItem key={option.value || option.label} value={option.value}>
                                {option.label || option.value || '(unnamed)'}
                            </MenuItem>
                        ))}
                    </TextField>
                </AppSettingsFormField>
            )}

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

export default AppSettingsConfigParamEnum;
