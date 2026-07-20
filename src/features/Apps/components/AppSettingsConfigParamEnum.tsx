import { IAppEditConfigParam } from '@/features/Apps/AppSettings.types';
import { Box, Button, IconButton, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { Plus, Trash2 } from 'lucide-react';
import { ReactNode } from 'react';
import { EditFormCheckboxField, EditFormCompactField, editFormDisabledInputSx } from '@/components/EditForm/EditFormField';
import {
    advancedOptionDescription,
    applyConfigParamDisableResets,
    configParamHasDefault,
    optionalInputDescription,
    readOnlyDescription,
} from './AppSettingsConfigParamCard';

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

function formatEnumOptionDisplay(option: { label: string; value: string }) {
    const label = option.label?.trim();
    const value = option.value?.trim();

    if (label && value && label !== value) {
        return `${label} (${value})`;
    }
    if (label) {
        return label;
    }
    if (value) {
        return value;
    }
    return '(unnamed)';
}

function AppSettingsConfigParamEnum({
    param,
    onUpdate,
}: {
    param: IAppEditConfigParam;
    onUpdate: (updates: Partial<IAppEditConfigParam>) => void;
}) {
    const hasDefault = configParamHasDefault(param);
    const canUseAdvanced = hasDefault || !!param.optional;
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
        if (param.default === removedValue || nextOptions.length === 0) {
            updates.default = '';
        }
        onUpdate(applyConfigParamDisableResets(param, updates));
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

            <EditFormCompactField label="Default value" dense disabled={options.length === 0}>
                <TextField
                    size="small"
                    fullWidth
                    select
                    disabled={options.length === 0}
                    sx={options.length === 0 ? editFormDisabledInputSx : undefined}
                    value={(param.default as string) || ''}
                    onChange={(event) =>
                        onUpdate(
                            applyConfigParamDisableResets(param, {
                                default: event.target.value === '' ? '' : event.target.value,
                            })
                        )
                    }
                    slotProps={{
                        select: {
                            displayEmpty: true,
                            renderValue: (selected) => {
                                if (selected === '') {
                                    return '(no default)';
                                }
                                const option = options.find((entry) => entry.value === selected);
                                return option ? formatEnumOptionDisplay(option) : String(selected);
                            },
                        },
                    }}
                >
                    <MenuItem value="">(no default)</MenuItem>
                    {options.map((option, optionIndex) => (
                        <MenuItem key={optionIndex} value={option.value}>
                            {formatEnumOptionDisplay(option)}
                        </MenuItem>
                    ))}
                </TextField>
            </EditFormCompactField>

            <Stack sx={{ mb: 0.5 }}>
                <EditFormCheckboxField
                    label="Optional Input"
                    description={optionalInputDescription}
                    checked={!!param.optional}
                    onChange={(checked) => onUpdate(applyConfigParamDisableResets(param, { optional: checked }))}
                />
                <EditFormCheckboxField
                    label="Advanced Option"
                    description={advancedOptionDescription}
                    checked={!!param.advanced}
                    disabled={!canUseAdvanced}
                    onChange={(checked) => onUpdate({ advanced: checked })}
                />
                <EditFormCheckboxField
                    label="Read Only"
                    description={readOnlyDescription}
                    checked={!!param.readonly}
                    disabled={!hasDefault}
                    onChange={(checked) => onUpdate({ readonly: checked })}
                />
            </Stack>
        </>
    );
}

export default AppSettingsConfigParamEnum;
