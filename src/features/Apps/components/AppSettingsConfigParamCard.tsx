import { IAppEditConfigParam } from '@/features/Apps/AppSettings.types';
import { Box, Chip, Divider, FormControl, IconButton, InputAdornment, Paper, TextField } from '@mui/material';
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import AppSettingsConfigParamBoolean from './AppSettingsConfigParamBoolean';
import AppSettingsConfigParamEnum from './AppSettingsConfigParamEnum';
import AppSettingsConfigParamNumber from './AppSettingsConfigParamNumber';
import AppSettingsConfigParamString from './AppSettingsConfigParamString';

export const optionalInputDescription =
    'Check this if the user should be able to submit your app without this input data';
export const advancedOptionDescription = 'Show this option under the advanced configuration section';
export const readOnlyDescription = 'Value will be fixed to the default value and cannot be modified by the user';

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
            return { color: 'warning' as const, label: 'string' };
        case 'number':
            return { color: 'success' as const, label: 'number' };
        case 'boolean':
            return { color: 'info' as const, label: 'boolean' };
        case 'enum':
            return { color: 'primary' as const, label: 'ENUM' };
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
            elevation={0}
            sx={{
                p: 3,
                mb: 4,
                bgcolor: 'surfaceMuted',
                borderColor: 'divider',
            }}
        >
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(0, 1fr) auto',
                    columnGap: 1,
                    alignItems: 'center',
                }}
            >
                <TextField
                    size="small"
                    fullWidth
                    label="config.json key"
                    required
                    placeholder="config.json key"
                    value={param.id}
                    onChange={(event) => onUpdate({ id: event.target.value })}
                    slotProps={{
                        input: {
                            sx: { pl: 1 },
                            startAdornment: typeChip ? (
                                <InputAdornment position="start">
                                    <Chip
                                        size="small"
                                        sx={{ fontSize: '10px', height: '18px' }}
                                        label={typeChip.label}
                                        color={typeChip.color}
                                        variant="filled"
                                    />
                                </InputAdornment>
                            ) : undefined,
                        },
                    }}
                />
                <Box sx={{ display: 'flex', gap: 0.25, flexShrink: 0 }}>
                    <IconButton disabled={index === 0} size="small" onClick={onMoveUp} aria-label="move up">
                        <ArrowUp size={15} />
                    </IconButton>

                    <IconButton
                        disabled={index === totalCount - 1}
                        size="small"
                        onClick={onMoveDown}
                        aria-label="move down"
                    >
                        <ArrowDown size={15} />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={onRemove} aria-label="delete">
                        <Trash2 size={15} />
                    </IconButton>
                </Box>
                <Box sx={{ gridColumn: 1 }}>
                    <FormControl fullWidth sx={{ mt: 1.5 }}>
                        <TextField
                            label="Description"
                            size="small"
                            fullWidth
                            multiline
                            minRows={1}
                            value={param.desc || ''}
                            onChange={(event) => onUpdate({ desc: event.target.value })}
                        />
                    </FormControl>

                    <Divider sx={{ my: 1.5 }} />

                    {param.type === 'string' && <AppSettingsConfigParamString param={param} onUpdate={onUpdate} />}
                    {param.type === 'number' && <AppSettingsConfigParamNumber param={param} onUpdate={onUpdate} />}
                    {param.type === 'boolean' && <AppSettingsConfigParamBoolean param={param} onUpdate={onUpdate} />}
                    {param.type === 'enum' && <AppSettingsConfigParamEnum param={param} onUpdate={onUpdate} />}
                </Box>
            </Box>
        </Paper>
    );
}

export default AppSettingsConfigParamCard;
