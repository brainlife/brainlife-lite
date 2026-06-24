import { IAppEditConfigParam } from '@/features/Apps/appEditHelpers';
import { AppEditFormApi } from '@/features/Apps/hooks/useAppEditForm';
import {
    Box,
    Button,
    Chip,
    Divider,
    IconButton,
    MenuItem,
    Paper,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { ComponentProps, ReactNode } from 'react';
import AppSettingsSection from './AppSettingsSection';
import { SettingsCheckboxField, SettingsCheckboxGroup } from './AppSettingsFormField';

function ConfigTextField(props: ComponentProps<typeof TextField>) {
    return <TextField size="small" margin="dense" fullWidth {...props} />;
}

function capitalize(value: string) {
    return value.charAt(0).toUpperCase() + value.slice(1);
}

function getConfigTypeChip(type: IAppEditConfigParam['type']) {
    switch (type) {
        case 'string':
            return { color: 'warning' as const, label: 'string', variant: 'outlined' as const };
        case 'number':
            return { color: 'success' as const, label: 'number', variant: 'outlined' as const };
        case 'boolean':
            return { color: 'info' as const, label: 'boolean', variant: 'outlined' as const };
        case 'enum':
            return { color: 'primary' as const, label: 'ENUM', variant: 'outlined' as const };
        default:
            return null;
    }
}

function ConfigTypeChip({ type }: { type: IAppEditConfigParam['type'] }) {
    const chip = getConfigTypeChip(type);
    if (!chip) return null;
    const isEnum = type === 'enum';
    return (
        <Chip
            size="small"
            label={chip.label}
            color={chip.color}
            variant={chip.variant}
            sx={{
                fontSize: '11px',
                height: 22,
                flexShrink: 0,
                fontWeight: isEnum ? 700 : 500,
                letterSpacing: isEnum ? 0.6 : 0,
            }}
        />
    );
}

function ConfigField({
    label,
    required = false,
    children,
}: {
    label: string;
    required?: boolean;
    children: ReactNode;
}) {
    return (
        <Stack spacing={0.5} sx={{ mb: 1 }}>
            <Typography
                variant="caption"
                fontWeight={600}
                color="text.secondary"
                sx={{ textTransform: 'uppercase', letterSpacing: 0.4 }}
            >
                {label}
                {required && (
                    <Box component="span" sx={{ color: 'error.main', ml: 0.25 }}>
                        *
                    </Box>
                )}
            </Typography>
            {children}
        </Stack>
    );
}

function EnumOptionField({
    label,
    children,
    showMobileLabel = true,
}: {
    label: string;
    children: ReactNode;
    showMobileLabel?: boolean;
}) {
    return (
        <Box sx={{ flex: 1, minWidth: 0 }}>
            {showMobileLabel && (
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
            )}
            {children}
        </Box>
    );
}

const optionalInputDescription = 'Check this if user should be able to submit your app without this input data';
const advancedOptionDescription = 'Show this option under advanced configuration section.';
const readOnlyDescription = 'Value will be fixed to the default value and user can not change it';

function AppSettingsConfigParamCard({
    param,
    index,
    totalCount,
    onUpdate,
    onRemove,
    onMoveUp,
    onMoveDown,
}: {
    param: IAppEditConfigParam;
    index: number;
    totalCount: number;
    onUpdate: (updates: Partial<IAppEditConfigParam>) => void;
    onRemove: () => void;
    onMoveUp: () => void;
    onMoveDown: () => void;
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

    const checkboxSection = (() => {
        if (param.type === 'string') {
            return (
                <SettingsCheckboxGroup>
                    <SettingsCheckboxField
                        label="Optional Input"
                        description={optionalInputDescription}
                        checked={!!param.optional}
                        onChange={(checked) => onUpdate({ optional: checked })}
                    />
                    <SettingsCheckboxField
                        label="Multi-line"
                        description="Allow user to enter text in multiple line"
                        checked={!!param.multiline}
                        onChange={(checked) => onUpdate({ multiline: checked })}
                    />
                    {(param.optional || hasDefault) && (
                        <SettingsCheckboxField
                            label="Advanced Option"
                            description={advancedOptionDescription}
                            checked={!!param.advanced}
                            onChange={(checked) => onUpdate({ advanced: checked })}
                        />
                    )}
                </SettingsCheckboxGroup>
            );
        }

        if (param.type === 'number') {
            return (
                <SettingsCheckboxGroup>
                    <SettingsCheckboxField
                        label="Optional Input"
                        description={optionalInputDescription}
                        checked={!!param.optional}
                        onChange={(checked) => onUpdate({ optional: checked })}
                    />
                    {(param.optional || hasDefault) && (
                        <SettingsCheckboxField
                            label="Advanced Option"
                            description={advancedOptionDescription}
                            checked={!!param.advanced}
                            onChange={(checked) => onUpdate({ advanced: checked })}
                        />
                    )}
                    <SettingsCheckboxField
                        label="Read Only"
                        description={readOnlyDescription}
                        checked={!!param.readonly}
                        onChange={(checked) => onUpdate({ readonly: checked })}
                    />
                </SettingsCheckboxGroup>
            );
        }

        if (param.type === 'boolean') {
            return (
                <SettingsCheckboxGroup>
                    <SettingsCheckboxField
                        label="Advanced Option"
                        description={advancedOptionDescription}
                        checked={!!param.advanced}
                        onChange={(checked) => onUpdate({ advanced: checked })}
                    />
                    <SettingsCheckboxField
                        label="Read Only"
                        description={readOnlyDescription}
                        checked={!!param.readonly}
                        onChange={(checked) => onUpdate({ readonly: checked })}
                    />
                </SettingsCheckboxGroup>
            );
        }

        if (param.type === 'enum') {
            return (
                <SettingsCheckboxGroup>
                    <SettingsCheckboxField
                        label="Optional Input"
                        description={optionalInputDescription}
                        checked={!!param.optional}
                        onChange={(checked) => onUpdate({ optional: checked })}
                    />
                    {(param.optional || hasDefault) && (
                        <SettingsCheckboxField
                            label="Advanced Option"
                            description={advancedOptionDescription}
                            checked={!!param.advanced}
                            onChange={(checked) => onUpdate({ advanced: checked })}
                        />
                    )}
                    <SettingsCheckboxField
                        label="Read Only"
                        description={readOnlyDescription}
                        checked={!!param.readonly}
                        onChange={(checked) => onUpdate({ readonly: checked })}
                    />
                </SettingsCheckboxGroup>
            );
        }

        return null;
    })();

    return (
        <Paper
            variant="outlined"
            sx={{
                p: 3,
                mb: 4,
                bgcolor: 'background.paper',
                boxShadow: 2,
                borderColor: 'divider',
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0, flex: 1 }}>
                    <Typography variant="subtitle2" fontWeight={600} color="primary" sx={{ wordBreak: 'break-all' }}>
                        {param.id || '(unnamed key)'}
                    </Typography>
                    <ConfigTypeChip type={param.type} />
                </Box>
                <Box sx={{ display: 'flex', gap: 0.25, flexShrink: 0 }}>
                    {index > 0 && (
                        <IconButton size="small" onClick={onMoveUp} aria-label="move up">
                            <ArrowUp size={15} />
                        </IconButton>
                    )}
                    {index < totalCount - 1 && (
                        <IconButton size="small" onClick={onMoveDown} aria-label="move down">
                            <ArrowDown size={15} />
                        </IconButton>
                    )}
                    <IconButton size="small" color="error" onClick={onRemove} aria-label="delete">
                        <Trash2 size={15} />
                    </IconButton>
                </Box>
            </Box>

            <Divider sx={{ mb: 1.5 }} />

            <ConfigField label="config.json key" required>
                <ConfigTextField required value={param.id} onChange={(event) => onUpdate({ id: event.target.value })} />
            </ConfigField>

            <ConfigField label="Description">
                <ConfigTextField
                    multiline
                    minRows={1}
                    value={param.desc || ''}
                    onChange={(event) => onUpdate({ desc: event.target.value })}
                />
            </ConfigField>

            {(param.type === 'string' || param.type === 'number') && (
                <>
                    {param.type === 'string' && (
                        <ConfigField label="Placeholder">
                            <ConfigTextField
                                value={param.placeholder || ''}
                                onChange={(event) => onUpdate({ placeholder: event.target.value })}
                                placeholder="optional text to show inside the form element if no value is specified"
                            />
                        </ConfigField>
                    )}

                    {param.type === 'string' && (
                        <ConfigField label="Default Value">
                            <ConfigTextField
                                value={defaultValue ?? ''}
                                onChange={(event) => onUpdate({ default: event.target.value })}
                                placeholder="(no default)"
                            />
                        </ConfigField>
                    )}

                    {!param.readonly && param.type === 'number' && (
                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mb: 0.5 }}>
                            <Box sx={{ flex: 1 }}>
                                <ConfigField label="Min">
                                    <ConfigTextField
                                        type="number"
                                        value={param.min ?? ''}
                                        onChange={(event) =>
                                            onUpdate({
                                                min: event.target.value === '' ? undefined : Number(event.target.value),
                                            })
                                        }
                                    />
                                </ConfigField>
                            </Box>
                            <Box sx={{ flex: 1 }}>
                                <ConfigField label="Max">
                                    <ConfigTextField
                                        type="number"
                                        value={param.max ?? ''}
                                        onChange={(event) =>
                                            onUpdate({
                                                max: event.target.value === '' ? undefined : Number(event.target.value),
                                            })
                                        }
                                    />
                                </ConfigField>
                            </Box>
                        </Stack>
                    )}

                    {param.type === 'number' && (
                        <ConfigField label="Default Value">
                            <ConfigTextField
                                type="number"
                                value={defaultValue ?? ''}
                                onChange={(event) =>
                                    onUpdate({
                                        default: event.target.value === '' ? null : Number(event.target.value),
                                    })
                                }
                                placeholder="(no default)"
                            />
                        </ConfigField>
                    )}
                </>
            )}

            {param.type === 'boolean' && (
                <ConfigField label="Default Value">
                    <ConfigTextField
                        select
                        value={param.default === true ? 'true' : 'false'}
                        onChange={(event) => onUpdate({ default: event.target.value === 'true' })}
                    >
                        <MenuItem value="true">true</MenuItem>
                        <MenuItem value="false">false</MenuItem>
                    </ConfigTextField>
                </ConfigField>
            )}

            {param.type === 'enum' && (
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
                        <Stack
                            direction="row"
                            spacing={1}
                            sx={{ display: { xs: 'none', md: 'flex' }, mb: 0.75, pr: 4.5 }}
                        >
                            <Typography
                                variant="caption"
                                fontWeight={600}
                                color="text.secondary"
                                sx={{ flex: 1, textTransform: 'uppercase', letterSpacing: 0.4 }}
                            >
                                Label
                            </Typography>
                            <Typography
                                variant="caption"
                                fontWeight={600}
                                color="text.secondary"
                                sx={{ flex: 1, textTransform: 'uppercase', letterSpacing: 0.4 }}
                            >
                                Description
                            </Typography>
                            <Typography
                                variant="caption"
                                fontWeight={600}
                                color="text.secondary"
                                sx={{ flex: 1, textTransform: 'uppercase', letterSpacing: 0.4 }}
                            >
                                Value
                            </Typography>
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
                                    <ConfigTextField
                                        margin="none"
                                        value={option.label}
                                        onChange={(event) => updateOption(optionIndex, { label: event.target.value })}
                                    />
                                </EnumOptionField>
                                <EnumOptionField label="Description">
                                    <ConfigTextField
                                        margin="none"
                                        value={option.desc}
                                        onChange={(event) => updateOption(optionIndex, { desc: event.target.value })}
                                    />
                                </EnumOptionField>
                                <EnumOptionField label="Value">
                                    <ConfigTextField
                                        margin="none"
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
                        <ConfigField label="Default value">
                            <ConfigTextField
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
                            </ConfigTextField>
                        </ConfigField>
                    )}
                </>
            )}

            {checkboxSection && (
                <>
                    <Divider sx={{ mt: 1.5, mb: 1.5 }} />
                    {checkboxSection}
                </>
            )}
        </Paper>
    );
}

function AppSettingsConfigurations({ editForm }: { editForm: AppEditFormApi }) {
    const { draft, addConfigParam, updateConfigParam, removeConfigParam, moveConfigParamUp, moveConfigParamDown } =
        editForm;

    return (
        <AppSettingsSection
            title="Configurations"
            description="Configuration parameters shown when users run this app."
        >
            <Box sx={{ width: '100%', maxWidth: 900 }}>
                {draft.configParams.map((param, index) => (
                    <AppSettingsConfigParamCard
                        key={param.pid}
                        param={param}
                        index={index}
                        totalCount={draft.configParams.length}
                        onUpdate={(updates) => updateConfigParam(param.pid, updates)}
                        onRemove={() => removeConfigParam(param.pid)}
                        onMoveUp={() => moveConfigParamUp(param.pid)}
                        onMoveDown={() => moveConfigParamDown(param.pid)}
                    />
                ))}

                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                    {(['string', 'number', 'boolean', 'enum'] as const).map((type) => (
                        <Button key={type} size="small" variant="outlined" onClick={() => addConfigParam(type)}>
                            Add {capitalize(type)}
                        </Button>
                    ))}
                </Stack>
            </Box>
        </AppSettingsSection>
    );
}

export default AppSettingsConfigurations;
