import { IAppEditConfigParam } from '@/features/Apps/AppSettings.types';
import { Box, Chip, Divider, IconButton, Paper, TextField, Typography } from '@mui/material';
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import AppSettingsConfigParamBoolean from './AppSettingsConfigParamBoolean';
import AppSettingsConfigParamEnum from './AppSettingsConfigParamEnum';
import { EditFormCompactField } from '@/components/EditForm/EditFormField';
import AppSettingsConfigParamNumber from './AppSettingsConfigParamNumber';
import AppSettingsConfigParamString from './AppSettingsConfigParamString';

export const optionalInputDescription =
    'Check this if the user should be able to submit your app without this input data';
export const advancedOptionDescription = 'Show this option under the advanced configuration section';
export const readOnlyDescription = 'Value will be fixed to the default value and cannot be modified by the user';

export const configParamDividerSx = { mt: 1.5, mb: 1.5 };

export function configParamHasDefault(param: IAppEditConfigParam): boolean {
    const { type, default: defaultValue } = param;

    if (type === 'number') {
        return typeof defaultValue === 'number' && Number.isFinite(defaultValue);
    }

    if (type === 'boolean') {
        return typeof defaultValue === 'boolean';
    }

    return defaultValue !== '' && defaultValue !== null && defaultValue !== undefined;
}

export function applyConfigParamDisableResets(
    param: IAppEditConfigParam,
    updates: Partial<IAppEditConfigParam>
): Partial<IAppEditConfigParam> {
    const nextParam = { ...param, ...updates };
    const update = { ...updates };
    const hasDefault = configParamHasDefault(nextParam);

    if (!hasDefault && nextParam.type !== 'boolean') {
        update.readonly = false;
    }

    if (nextParam.type === 'string' || nextParam.type === 'number' || nextParam.type === 'enum') {
        const canUseAdvanced = hasDefault || !!nextParam.optional;
        if (!canUseAdvanced) {
            update.advanced = false;
        }
    }

    return update;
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
    const typeChip = getConfigTypeChip(param.type);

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
                    <Typography
                        variant="subtitle2"
                        fontWeight={600}
                        color={param.id ? 'primary.main' : 'warning.dark'}
                        sx={{ wordBreak: 'break-all' }}
                    >
                        {param.id || '(unnamed key)'}
                    </Typography>
                    {typeChip && (
                        <Chip
                            size="small"
                            label={typeChip.label}
                            color={typeChip.color}
                            variant={typeChip.variant}
                            sx={{
                                fontSize: '11px',
                                height: 22,
                                flexShrink: 0,
                                fontWeight: param.type === 'enum' ? 700 : 500,
                                letterSpacing: param.type === 'enum' ? 0.6 : 0,
                            }}
                        />
                    )}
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

            <EditFormCompactField label="config.json key" required dense>
                <TextField
                    size="small"
                    fullWidth
                    required
                    value={param.id}
                    onChange={(event) => onUpdate({ id: event.target.value })}
                />
            </EditFormCompactField>

            <EditFormCompactField label="Description" dense>
                <TextField
                    size="small"
                    fullWidth
                    multiline
                    minRows={2}
                    value={param.desc || ''}
                    onChange={(event) => onUpdate({ desc: event.target.value })}
                />
            </EditFormCompactField>

            <Divider sx={configParamDividerSx} />

            {param.type === 'string' && <AppSettingsConfigParamString param={param} onUpdate={onUpdate} />}
            {param.type === 'number' && <AppSettingsConfigParamNumber param={param} onUpdate={onUpdate} />}
            {param.type === 'boolean' && <AppSettingsConfigParamBoolean param={param} onUpdate={onUpdate} />}
            {param.type === 'enum' && <AppSettingsConfigParamEnum param={param} onUpdate={onUpdate} />}
        </Paper>
    );
}

export default AppSettingsConfigParamCard;
