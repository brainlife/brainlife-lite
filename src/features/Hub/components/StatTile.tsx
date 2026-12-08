import { Box, Paper, Tooltip, Typography } from '@mui/material';
import { SparkLineChart } from '@mui/x-charts/SparkLineChart';
import { ReactNode } from 'react';

/**
 * One dashboard total: a label, a large value, a detail line, and below it a trend line, a breakdown bar or an
 * `extra` line (in that order of preference).
 */
function StatTile({
    label,
    value,
    detail,
    trend,
    breakdown,
    extra,
    color,
}: {
    label: string;
    value: ReactNode;
    detail: ReactNode;
    trend?: number[];
    breakdown?: { label: string; share: number; color: string }[];
    extra?: ReactNode;
    color: string;
}) {
    const hasTrend = !!trend && trend.length > 1;
    const hasBreakdown = !!breakdown && breakdown.length > 0;
    return (
        <Paper elevation={0} sx={{ px: 2, pt: 1.5, pb: 1, minWidth: 0 }}>
            <Typography variant="caption" color="text.secondary">
                {label}
            </Typography>
            <Typography
                sx={{ fontSize: 'h1.fontSize', fontWeight: 400, lineHeight: 1.2, fontVariantNumeric: 'tabular-nums' }}
            >
                {value}
            </Typography>
            <Typography variant="data" color="text.secondary" noWrap component="div">
                {detail}
            </Typography>
            <Box sx={{ height: 28, mt: 0.5 }}>
                {hasTrend && <SparkLineChart data={trend} height={28} area curve="natural" color={color} />}
                {hasBreakdown && (
                    <Box sx={{ display: 'flex', gap: '2px', height: 8, mt: 1.25, borderRadius: 1, overflow: 'hidden' }}>
                        {breakdown.map((part) => (
                            <Tooltip key={part.label} title={`${part.label} · ${Math.round(part.share * 100)}%`}>
                                <Box sx={{ flexGrow: part.share, minWidth: 3, bgcolor: part.color }} />
                            </Tooltip>
                        ))}
                    </Box>
                )}
                {!hasTrend && !hasBreakdown && extra && (
                    <Typography variant="data" color="text.secondary" noWrap component="div" sx={{ pt: 0.5 }}>
                        {extra}
                    </Typography>
                )}
            </Box>
        </Paper>
    );
}

export default StatTile;
