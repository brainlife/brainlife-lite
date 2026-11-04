import '@/components/BaseConfigTable/BaseConfigTable.styles.css';
import { IApp, IAppConfig } from '@/models/App.model';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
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
import { ChevronDown } from 'lucide-react';
import { useMemo } from 'react';

const getEnumLabel = (appConfig: IAppConfig) => {
    const defaultValue = appConfig.default;
    if (defaultValue === undefined || defaultValue === null) return null;
    const option = appConfig.options?.find((opt) => opt.value === defaultValue.toString());
    return option?.label ?? null;
};

function AppConfigItem({ configKey, appConfig }: { configKey: string; appConfig: IAppConfig }) {
    const enumLabel = appConfig.type === 'enum' ? getEnumLabel(appConfig) : null;

    const hasRange = appConfig.min !== undefined || appConfig.max !== undefined;

    return (
        <Accordion disableGutters elevation={0} sx={{ bgcolor: 'surfaceMuted', '&::before': { display: 'none' } }}>
            <AccordionSummary
                expandIcon={<ChevronDown size={16} />}
                sx={{ minHeight: 0, px: 1.5 }}
                slotProps={{ content: { sx: { my: 0.75 } } }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                    <Typography variant="body2" color="primary.main">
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
                    {appConfig.readonly && <Chip size="small" label="readonly" color="default" sx={{ height: 22 }} />}
                    {appConfig.multiline && <Chip size="small" label="multiline" color="default" sx={{ height: 22 }} />}
                </Box>
            </AccordionSummary>
            <AccordionDetails>
                {appConfig.desc && (
                    <Typography variant="body2" color="text.secondary">
                        {appConfig.desc}
                    </Typography>
                )}

                <Stack direction="row" spacing={2} useFlexGap sx={{ flexWrap: 'wrap' }}>
                    <Typography variant="caption">
                        Default: {enumLabel ?? (appConfig.default == null ? 'No default' : String(appConfig.default))}
                    </Typography>
                    {appConfig.placeholder && (
                        <Typography variant="caption" color="text.secondary">
                            Placeholder: {appConfig.placeholder}
                        </Typography>
                    )}
                    {hasRange && (
                        <Typography variant="caption" color="text.secondary">
                            Range: {appConfig.min ?? '—'} – {appConfig.max ?? '—'}
                        </Typography>
                    )}
                </Stack>

                {appConfig.type === 'enum' && !!appConfig.options?.length && (
                    <Box sx={{ mt: 0.25 }}>
                        <Typography variant="caption">Options:</Typography>
                        <TableContainer>
                            <Table size="small" sx={{ fontFamily: 'monospace', fontSize: '11px' }}>
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ py: 0.25, fontSize: 'inherit', fontFamily: 'inherit' }}>
                                            Label
                                        </TableCell>
                                        <TableCell sx={{ py: 0.25, fontSize: 'inherit', fontFamily: 'inherit' }}>
                                            Value
                                        </TableCell>
                                        <TableCell sx={{ py: 0.25, fontSize: 'inherit', fontFamily: 'inherit' }}>
                                            Description
                                        </TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {appConfig.options.map((option) => (
                                        <TableRow key={option.value}>
                                            <TableCell sx={{ py: 0.25, fontSize: 'inherit', fontFamily: 'inherit' }}>
                                                {option.label}
                                            </TableCell>
                                            <TableCell sx={{ py: 0.25, fontSize: 'inherit', fontFamily: 'inherit' }}>
                                                {option.value}
                                                {option.value === appConfig.default?.toString() && ' (default)'}
                                            </TableCell>
                                            <TableCell sx={{ py: 0.25, fontSize: 'inherit', fontFamily: 'inherit' }}>
                                                {option.desc || '—'}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Box>
                )}
            </AccordionDetails>
        </Accordion>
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
        <Stack spacing={1}>
            {standardConfigs.map(([key, value]) => (
                <AppConfigItem key={key} configKey={key} appConfig={value} />
            ))}
            {advancedConfigs.length > 0 && (
                <Box sx={{ mt: standardConfigs.length > 0 ? 0.5 : 0 }}>
                    <Typography variant="subtitle1" color="primary.main" sx={{ mb: 1 }}>
                        Advanced
                    </Typography>
                    <Stack spacing={1}>
                        {advancedConfigs.map(([key, value]) => (
                            <AppConfigItem key={key} configKey={key} appConfig={value} />
                        ))}
                    </Stack>
                </Box>
            )}
        </Stack>
    );
}

export default Appconfigurations;
