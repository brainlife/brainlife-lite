import '@/components/BaseConfigTable/BaseConfigTable.styles.css';
import { IApp, IAppConfig } from '@/models/App.model';
import {
    Box,
    Chip,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';
import { useMemo } from 'react';

const formatDefaultValue = (value: IAppConfig['default']) => {
    if (value === '') return 'empty';
    if (value === undefined) return 'undefined';
    if (value === null) return 'null';
    return value.toString();
};

const getValueClassName = (value: IAppConfig['default']) => {
    if (value === '' || value === undefined || value === null) return 'empty';
    return typeof value;
};

const getEnumLabel = (appConfig: IAppConfig) => {
    const defaultValue = appConfig.default;
    if (defaultValue === undefined || defaultValue === null) return null;
    const option = appConfig.options?.find((opt) => opt.value === defaultValue.toString());
    return option?.label ?? null;
};

function AppConfigItem({ configKey, appConfig }: { configKey: string; appConfig: IAppConfig }) {
    const defaultClassName = getValueClassName(appConfig.default);
    const enumLabel = appConfig.type === 'enum' ? getEnumLabel(appConfig) : null;

    return (
        <Box
            sx={{
                py: 2,
                borderBottom: '1px solid',
                borderColor: 'divider',
                '&:last-child': { borderBottom: 0 },
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 0.5 }}>
                <Typography variant="subtitle2" color="primary.main" sx={{ fontWeight: 700 }}>
                    {configKey}
                    {!appConfig.optional && (
                        <Box component="span" sx={{ color: 'error.main', ml: 0.25 }}>
                            *
                        </Box>
                    )}
                </Typography>
                {appConfig.type && (
                    <Chip
                        size="small"
                        label={appConfig.type}
                        variant="outlined"
                        sx={{ fontSize: '11px', height: 22 }}
                    />
                )}
                {appConfig.readonly && (
                    <Chip size="small" label="readonly" color="default" sx={{ fontSize: '11px', height: 22 }} />
                )}
                {appConfig.multiline && (
                    <Chip size="small" label="multiline" color="default" sx={{ fontSize: '11px', height: 22 }} />
                )}
            </Box>

            {appConfig.desc && (
                <Typography variant="body2" color="text.secondary">
                    {appConfig.desc}
                </Typography>
            )}

            <Typography variant="caption">
                Default:{' '}
                <Typography
                    component="span"
                    className={defaultClassName}
                    sx={{ fontFamily: 'inherit', fontSize: 'inherit' }}
                >
                    {formatDefaultValue(appConfig.default)}
                </Typography>
                {enumLabel && (
                    <Typography component="span" color="text.secondary" sx={{ ml: 0.5, fontFamily: 'inherit' }}>
                        ({enumLabel})
                    </Typography>
                )}
            </Typography>

            {(appConfig.placeholder || appConfig.min !== undefined || appConfig.max !== undefined) && (
                <Stack direction="row" spacing={2} sx={{ mt: 0.5, flexWrap: 'wrap' }}>
                    {appConfig.placeholder && (
                        <Typography variant="caption" color="text.secondary">
                            Placeholder: {appConfig.placeholder}
                        </Typography>
                    )}
                    {(appConfig.min !== undefined || appConfig.max !== undefined) && (
                        <Typography variant="caption" color="text.secondary">
                            Range: {appConfig.min ?? '—'} – {appConfig.max ?? '—'}
                        </Typography>
                    )}
                </Stack>
            )}

            {appConfig.type === 'enum' && !!appConfig.options?.length && (
                <Box sx={{ mt: 0.5 }}>
                    <Typography variant="caption">Options:</Typography>
                    <Box sx={{ pl: 4 }}>
                        <TableContainer>
                            <Table size="small" sx={{ fontFamily: 'monospace', fontSize: '11px' }}>
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ py: 0.5, fontSize: 'inherit', fontFamily: 'inherit' }}>
                                            Value
                                        </TableCell>
                                        <TableCell sx={{ py: 0.5, fontSize: 'inherit', fontFamily: 'inherit' }}>
                                            Label
                                        </TableCell>
                                        <TableCell sx={{ py: 0.5, fontSize: 'inherit', fontFamily: 'inherit' }}>
                                            Description
                                        </TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {appConfig.options.map((option) => (
                                        <TableRow key={option.value}>
                                            <TableCell sx={{ py: 0.5, fontSize: 'inherit', fontFamily: 'inherit' }}>
                                                {option.value}
                                                {option.value === appConfig.default?.toString() && ' (default)'}
                                            </TableCell>
                                            <TableCell sx={{ py: 0.5, fontSize: 'inherit', fontFamily: 'inherit' }}>
                                                {option.label}
                                            </TableCell>
                                            <TableCell sx={{ py: 0.5, fontSize: 'inherit', fontFamily: 'inherit' }}>
                                                {option.desc || '—'}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Box>
                </Box>
            )}
        </Box>
    );
}

function Appconfigurations({ app }: { app: IApp }) {
    const config = app.config;

    const { standardConfigs, advancedConfigs } = useMemo(() => {
        const entries = Object.entries(config || {})
            .filter(([key, value]) => key[0] !== '_' && value.type !== 'input')
            .sort((a, b) => (a[1]._order || 0) - (b[1]._order || 0));

        return {
            standardConfigs: entries.filter(([, value]) => !value.advanced),
            advancedConfigs: entries.filter(([, value]) => value.advanced),
        };
    }, [config]);

    if (standardConfigs.length === 0 && advancedConfigs.length === 0) {
        return (
            <Typography variant="body2" color="text.secondary">
                No configurations defined for this app.
            </Typography>
        );
    }

    return (
        <Box>
            {standardConfigs.map(([key, value]) => (
                <AppConfigItem key={key} configKey={key} appConfig={value} />
            ))}
            {advancedConfigs.length > 0 && (
                <Box sx={{ mt: standardConfigs.length > 0 ? 3 : 0 }}>
                    <Typography
                        variant="subtitle1"
                        color="primary.main"
                        sx={{ fontWeight: 600, mb: 1.5, letterSpacing: '0.02em' }}
                    >
                        Advanced
                    </Typography>
                    {advancedConfigs.map(([key, value]) => (
                        <AppConfigItem key={key} configKey={key} appConfig={value} />
                    ))}
                </Box>
            )}
        </Box>
    );
}

export default Appconfigurations;
