import { Box, Paper, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import type { IDashboardSummary } from '@/hooks/dashboardQueries';

function StatTile({ label, value, detail }: { label: string; value: ReactNode; detail?: ReactNode }) {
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
                {detail ?? ' '}
            </Typography>
        </Paper>
    );
}

function relativeDate(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.valueOf())) return '-';
    const days = Math.round((date.valueOf() - Date.now()) / 86_400_000);
    const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
    if (Math.abs(days) < 1) return 'today';
    if (Math.abs(days) < 60) return rtf.format(days, 'day');
    if (Math.abs(days) < 730) return rtf.format(Math.round(days / 30), 'month');
    return rtf.format(Math.round(days / 365), 'year');
}

/** Totals for the project; `summary` is null when the dashboard has not been built, then only `subjects` is known. */
export default function DashboardStatTiles({
    summary,
    subjects,
}: {
    summary: IDashboardSummary | null;
    subjects?: number;
}) {
    const subjectCount = summary ? summary.coverage.subjects.length : subjects;
    const tiles = [
        { label: 'Subjects', value: subjectCount?.toLocaleString() ?? '-' },
        ...(summary
            ? [
                  { label: 'Derivative types', value: summary.datatypes.length.toLocaleString() },
                  ...(summary.hasSessions
                      ? [{ label: 'Sessions', value: summary.sessions.length.toLocaleString() }]
                      : []),
                  {
                      label: 'Last update',
                      value: relativeDate(summary.updated),
                      detail: new Date(summary.updated).toLocaleDateString(),
                  },
              ]
            : []),
    ];
    return (
        <Box
            sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr 1fr', md: `repeat(${tiles.length}, minmax(0, 1fr))` },
                gap: 1,
            }}
        >
            {tiles.map((t) => (
                <StatTile key={t.label} {...t} />
            ))}
        </Box>
    );
}
