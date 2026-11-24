import { fillMonthlyUsage, getViolinPath, toMonthlyUsageCsv } from '@/features/Apps/AppPage.helpers';
import { appQueries } from '@/hooks/appQueries';
import { IApp } from '@/models/App.model';
import { Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { KeyboardEvent, useMemo, useState } from 'react';

const WIDTH = 240;
const GUTTER = 34; // year labels
const PX_PER_MONTH = 6;
const VIOLIN_SHARE = 0.5; // the violin's widest month uses half the plot width

function formatMonth(month: string) {
    const [year, monthIndex] = month.split('-').map(Number);
    return new Date(Date.UTC(year, monthIndex - 1, 1)).toLocaleDateString(undefined, {
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    });
}

function downloadCsv(filename: string, content: string) {
    const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
}

/** Runs per month as a vertical violin: newest month at the top, oldest at the bottom. */
function AppUsage({ app }: { app: IApp }) {
    const { data, isLoading, isError } = useQuery(appQueries.usage(app.github));
    const months = useMemo(() => fillMonthlyUsage(data ?? [], app.create_date, new Date()), [data, app.create_date]);
    const [hovered, setHovered] = useState<number | null>(null);
    const [pinned, setPinned] = useState<number | null>(null);

    if (isLoading) return <Skeleton variant="rounded" height={220} />;
    const total = months.reduce((sum, month) => sum + month.runs, 0);
    if (isError || total === 0) {
        return (
            <Typography variant="data" color="text.secondary">
                Usage is not available for this app yet.
            </Typography>
        );
    }

    const height = Math.min(720, Math.max(240, months.length * PX_PER_MONTH));
    const violinWidth = (WIDTH - GUTTER) * VIOLIN_SHARE;
    const violinLeft = GUTTER + (WIDTH - GUTTER - violinWidth) / 2;
    const step = months.length > 1 ? height / (months.length - 1) : 0;
    const yOf = (index: number) => (months.length - 1 - index) * step;
    const max = Math.max(...months.map((month) => month.runs));
    const peak = months.find((month) => month.runs === max);
    const years = months.flatMap((month, index) =>
        month.month.endsWith('-01') ? [{ index, year: month.month.slice(0, 4) }] : []
    );
    const yearEvery = years.length > 8 ? 2 : 1;
    const active = hovered ?? pinned;
    const activeMonth = active != null ? months[active] : undefined;

    const onKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
        if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
        event.preventDefault();
        const current = pinned ?? months.length - 1;
        const next = event.key === 'ArrowUp' ? current + 1 : current - 1;
        setPinned(Math.min(months.length - 1, Math.max(0, next)));
    };

    return (
        <Stack spacing={1}>
            <Stack direction="row" alignItems="baseline" justifyContent="space-between" spacing={1}>
                <Typography variant="data" color="text.secondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                    {total.toLocaleString()} runs · peak {peak ? formatMonth(peak.month) : ''}
                </Typography>
                <Button
                    size="small"
                    startIcon={<Download size={14} />}
                    onClick={() =>
                        downloadCsv(`${app.github?.replace('/', '_') ?? app._id}-usage.csv`, toMonthlyUsageCsv(months))
                    }
                    sx={{ textTransform: 'none', flexShrink: 0 }}
                >
                    CSV
                </Button>
            </Stack>
            <Typography variant="data" sx={{ minHeight: '1.43em', fontVariantNumeric: 'tabular-nums' }}>
                {activeMonth ? (
                    <>
                        <b>{formatMonth(activeMonth.month)}</b> · {activeMonth.runs.toLocaleString()} runs ·{' '}
                        {activeMonth.users.toLocaleString()} users
                    </>
                ) : (
                    <Box component="span" sx={{ color: 'text.disabled' }}>
                        Hover or click a month
                    </Box>
                )}
            </Typography>
            <Box
                component="svg"
                viewBox={`0 -4 ${WIDTH} ${height + 8}`}
                role="img"
                aria-label={`Monthly runs for ${app.name}, newest at the top`}
                tabIndex={0}
                onKeyDown={onKeyDown}
                onMouseLeave={() => setHovered(null)}
                sx={{ width: '100%', display: 'block', color: 'primary.main', outline: 'none', cursor: 'pointer' }}
            >
                {years
                    .filter((_, index) => index % yearEvery === 0)
                    .map(({ index, year }) => (
                        <g key={year}>
                            <line
                                x1={GUTTER}
                                x2={WIDTH}
                                y1={yOf(index)}
                                y2={yOf(index)}
                                stroke="currentColor"
                                strokeOpacity={0.12}
                            />
                            <Box
                                component="text"
                                x={0}
                                y={yOf(index) + 3}
                                sx={{ fill: 'currentColor', fontSize: 10, opacity: 0.7 }}
                                color="text.secondary"
                            >
                                {year}
                            </Box>
                        </g>
                    ))}
                <g transform={`translate(${violinLeft},0)`}>
                    <path
                        d={getViolinPath(
                            months.map((month) => month.runs),
                            violinWidth,
                            height
                        )}
                        fill="currentColor"
                        fillOpacity={0.16}
                        stroke="currentColor"
                        strokeWidth={1.25}
                    />
                    {activeMonth && active != null && (
                        <g>
                            <line
                                x1={GUTTER - violinLeft}
                                x2={WIDTH - violinLeft}
                                y1={yOf(active)}
                                y2={yOf(active)}
                                stroke="currentColor"
                                strokeOpacity={0.6}
                            />
                        </g>
                    )}
                </g>
                {months.map((month, index) => (
                    <rect
                        key={month.month}
                        x={0}
                        y={yOf(index) - Math.max(step, 2) / 2}
                        width={WIDTH}
                        height={Math.max(step, 2)}
                        fill="transparent"
                        onMouseEnter={() => setHovered(index)}
                        onClick={() => setPinned((current) => (current === index ? null : index))}
                    />
                ))}
            </Box>
        </Stack>
    );
}

export default AppUsage;
