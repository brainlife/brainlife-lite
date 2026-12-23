import { useState } from 'react';
import { Box, Stack, Tab, Tabs, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { Batch, formatMetric, METRICS, MetricGroup } from '@/domains/validation/validationEngine';
import ScoringModeHelp from './ScoringModeHelp';
import {
    engineTableSx,
    metricDirection,
    metricLabel,
    metricTabsSx,
    metricUnit,
    scoreValue,
} from '@/features/ValidationEngine/enginePresentation';

export default function MetricResults({ batch, initialGroup = 'raw' }: { batch: Batch; initialGroup?: MetricGroup }) {
    const [group, setGroup] = useState<MetricGroup>(initialGroup);
    const scores = batch.summary?.[group] || {};
    const keys = [...new Set([...METRICS, ...Object.keys(scores)])];
    return (
        <Box>
            <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1}>
                <Tabs
                    value={group}
                    onChange={(_, value: MetricGroup) => setGroup(value)}
                    aria-label="Result detail metrics"
                    sx={metricTabsSx}
                >
                    <Tab label="Raw" value="raw" />
                    <Tab label="Neighbor-corrected" value="target_informed_neighbor_corrected" />
                </Tabs>
                <ScoringModeHelp compact />
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ my: 2, fontSize: '.8rem' }}>
                {group === 'raw'
                    ? 'Direct comparison with the undisclosed reference masks.'
                    : 'Local neighbor tolerance uses the reference during scoring, rather than improving the submitted prediction.'}{' '}
                Each image has equal weight. ± is the standard deviation across images, not a confidence interval.
            </Typography>
            <Table size="small" aria-label="All evaluation metrics" sx={engineTableSx}>
                <TableHead>
                    <TableRow>
                        <TableCell sx={{ width: '46%' }}>Metric</TableCell>
                        <TableCell align="right">Mean ± SD</TableCell>
                        <TableCell align="right" sx={{ width: 62 }}>
                            Images
                        </TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {keys.map((key) => {
                        const value = scores[key],
                            direction = metricDirection(key);
                        return (
                            <TableRow key={key}>
                                <TableCell component="th" scope="row" sx={{ overflowWrap: 'anywhere' }}>
                                    <Typography variant="body2" fontWeight={600}>
                                        {metricLabel(key)}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {metricUnit(key)}
                                        {direction
                                            ? ` · ${direction === 'higher' ? '↑ Higher' : '↓ Lower'} is better`
                                            : ''}
                                    </Typography>
                                </TableCell>
                                <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                                    <Typography variant="body2" fontWeight={600}>
                                        {scoreValue(value) === undefined ? '—' : formatMetric(value.mean)}
                                    </Typography>
                                    {scoreValue(value) !== undefined && (
                                        <Typography variant="caption" color="text.secondary">
                                            ± {formatMetric(value.std)}
                                        </Typography>
                                    )}
                                </TableCell>
                                <TableCell
                                    align="right"
                                    sx={{ fontVariantNumeric: 'tabular-nums', color: 'text.secondary' }}
                                >
                                    {value?.n || '—'}
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
            <Typography variant="caption" color="text.secondary" display="block" mt={2}>
                A dash means no score is available. Diagnostic voxel counts are not ranking criteria.
            </Typography>
        </Box>
    );
}
