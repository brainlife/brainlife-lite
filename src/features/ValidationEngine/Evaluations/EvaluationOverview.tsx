import { useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Collapse,
    MenuItem,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import { ArrowUpRight, CheckCheck, CircleAlert, Clock3 } from 'lucide-react';
import { Batch } from '@/domains/validation/validationEngine';
import {
    activityCounts,
    activityDays,
    activityRows,
    ActivityScope,
    HISTORY_LIMIT,
    utcDay,
} from '@/features/ValidationEngine/dashboardData';
import { engineFilterSx, engineTableSx } from '@/features/ValidationEngine/enginePresentation';
import { statusColors } from '@/domains/task/Task.consts';

function ActivityPlaceholder({ loading, error }: { loading: boolean; error?: string }) {
    if (loading)
        return (
            <Box role="status" sx={{ minHeight: 152, display: 'grid', placeItems: 'center', color: 'text.secondary' }}>
                Loading activity…
            </Box>
        );
    return (
        <Box sx={{ minHeight: 152, display: 'grid', placeItems: 'center' }}>
            <Typography variant="body2" color="text.secondary">
                {error ? 'Activity is unavailable.' : 'No submissions in this period.'}
            </Typography>
        </Box>
    );
}

export default function EvaluationOverview({
    batches,
    loading,
    error,
    scope,
    onScope,
    onExplore,
    uploadErrors,
    onRetry,
}: {
    batches: Batch[];
    loading: boolean;
    error?: string;
    scope: ActivityScope;
    onScope: (scope: ActivityScope) => void;
    onExplore: (status: string, day?: string) => void;
    uploadErrors: Record<string, string>;
    onRetry: () => void;
}) {
    const [showData, setShowData] = useState(false);
    const rows = activityRows(batches, { ...scope, day: '' });
    const counts = activityCounts(rows, uploadErrors);
    const days = activityDays(rows, scope.period, uploadErrors);
    const teams = [...new Set(batches.map((b) => b.team))].sort();
    return (
        <Box component="section" aria-label="Your submission activity" sx={{ minWidth: 0 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1}>
                <Box>
                    <Typography component="h3" fontSize=".9rem" fontWeight={650}>
                        Your submission activity
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        Your account only · all benchmark versions
                    </Typography>
                </Box>
                <Button
                    size="small"
                    endIcon={<ArrowUpRight size={14} />}
                    onClick={() => onExplore('all')}
                    sx={{ flexShrink: 0, fontSize: '.73rem' }}
                >
                    Explore
                </Button>
            </Stack>
            <Stack direction="row" flexWrap="wrap" gap={1} sx={{ ...engineFilterSx, mt: 1.5 }}>
                <TextField
                    select
                    size="small"
                    label="Activity period"
                    value={scope.period}
                    onChange={(e) => onScope({ ...scope, period: e.target.value as ActivityScope['period'], day: '' })}
                    sx={{ width: 155 }}
                >
                    <MenuItem value="7">Last 7 days</MenuItem>
                    <MenuItem value="30">Last 30 days</MenuItem>
                    <MenuItem value="90">Last 90 days</MenuItem>
                    <MenuItem value="all">Loaded history</MenuItem>
                </TextField>
                {teams.length > 1 && (
                    <TextField
                        select
                        size="small"
                        label="Activity team"
                        SelectProps={{ displayEmpty: true }}
                        InputLabelProps={{ shrink: true }}
                        value={scope.team}
                        onChange={(e) => onScope({ ...scope, team: e.target.value, day: '' })}
                        sx={{ flex: 1, minWidth: 130 }}
                    >
                        <MenuItem value="">All your teams</MenuItem>
                        {teams.map((team) => (
                            <MenuItem key={team} value={team}>
                                {team}
                            </MenuItem>
                        ))}
                    </TextField>
                )}
            </Stack>
            {error && (
                <Alert
                    severity="warning"
                    sx={{ mt: 1 }}
                    action={
                        <Button size="small" onClick={onRetry}>
                            Retry
                        </Button>
                    }
                >
                    Activity updates unavailable. {batches.length ? 'Showing the last available history.' : ''}
                </Alert>
            )}
            <Stack
                direction="row"
                gap={1.5}
                flexWrap="wrap"
                sx={{ mt: 1.5, '& button': { p: 0, minWidth: 0, fontSize: '.72rem', gap: 0.5 } }}
            >
                <Button onClick={() => onExplore('all')}>
                    {loading || (error && !batches.length) ? '—' : counts.all} attempts
                </Button>
                {[
                    { key: 'complete', label: 'complete', Icon: CheckCheck, color: statusColors.success },
                    { key: 'active', label: 'in progress', Icon: Clock3, color: statusColors.running },
                    { key: 'attention', label: 'need attention', Icon: CircleAlert, color: statusColors.failure },
                ].map(({ key, label, Icon, color }) => (
                    <Button key={key} onClick={() => onExplore(key)} sx={{ color }}>
                        <Icon size={13} />
                        {loading || (error && !batches.length) ? '—' : counts[key as keyof typeof counts]} {label}
                    </Button>
                ))}
            </Stack>
            {loading || !rows.length ? (
                <ActivityPlaceholder loading={loading} error={error} />
            ) : (
                <Box sx={{ height: 152, width: '100%', minWidth: 0 }}>
                    <BarChart
                        aria-label="Submission attempts by date and current status"
                        height={152}
                        skipAnimation
                        hideLegend
                        grid={{ horizontal: true }}
                        borderRadius={2}
                        margin={{ left: 0, right: 8, top: 12, bottom: 0 }}
                        xAxis={[
                            {
                                scaleType: 'band',
                                tickInterval: (_, index) => index % Math.max(1, Math.ceil(days.length / 5)) === 0,
                                data: days.map((d) => d.day),
                                valueFormatter: (day) =>
                                    new Date(`${day}T00:00:00Z`).toLocaleDateString(undefined, {
                                        month: 'short',
                                        day: 'numeric',
                                        timeZone: 'UTC',
                                    }),
                                tickLabelStyle: { fontSize: 10 },
                                height: 28,
                            },
                        ]}
                        yAxis={[{ min: 0, tickMinStep: 1, width: 28, tickLabelStyle: { fontSize: 10 } }]}
                        series={[
                            {
                                id: 'complete',
                                label: 'Currently complete',
                                data: days.map((d) => d.complete),
                                stack: 'status',
                                color: statusColors.success,
                            },
                            {
                                id: 'active',
                                label: 'Currently in progress',
                                data: days.map((d) => d.active),
                                stack: 'status',
                                color: statusColors.running,
                            },
                            {
                                id: 'attention',
                                label: 'Currently needs attention',
                                data: days.map((d) => d.attention),
                                stack: 'status',
                                color: statusColors.failure,
                            },
                        ]}
                        onItemClick={(_, item) => onExplore(String(item.seriesId), days[item.dataIndex]?.day)}
                        sx={{ '& .MuiBarElement-root': { cursor: 'pointer' } }}
                    />
                </Box>
            )}
            <Typography variant="caption" color="text.secondary" display="block">
                Submissions by date (UTC), colored by current status. Click a bar to explore.
                {scope.period === 'all' && ' Only dates with submissions are shown.'}
                {rows.some((row) => !utcDay(row.createdAt)) &&
                    ' Records without a valid date are excluded from the chart.'}
            </Typography>
            <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}>
                <Typography variant="caption" color="text.secondary">
                    {batches.length >= HISTORY_LIMIT
                        ? 'Latest 100 submissions only; older history may be missing.'
                        : 'Based on your loaded history (up to 100 submissions).'}
                </Typography>
                <Button
                    size="small"
                    onClick={() => setShowData(!showData)}
                    aria-expanded={showData}
                    sx={{ fontSize: '.7rem', flexShrink: 0 }}
                >
                    {showData ? 'Hide data' : 'View data'}
                </Button>
            </Stack>
            <Collapse in={showData}>
                <Box sx={{ maxHeight: 240, overflowY: 'auto' }}>
                    <Table size="small" aria-label="Daily submission activity" sx={engineTableSx}>
                        <TableHead>
                            <TableRow>
                                <TableCell>Date (UTC)</TableCell>
                                <TableCell align="right">Attempts</TableCell>
                                <TableCell align="right">Complete now</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {days
                                .filter((d) => d.all)
                                .map((d) => (
                                    <TableRow key={d.day}>
                                        <TableCell>
                                            <Button size="small" onClick={() => onExplore('all', d.day)}>
                                                {d.day}
                                            </Button>
                                        </TableCell>
                                        <TableCell align="right">{d.all}</TableCell>
                                        <TableCell align="right">{d.complete}</TableCell>
                                    </TableRow>
                                ))}
                        </TableBody>
                    </Table>
                </Box>
            </Collapse>
        </Box>
    );
}
