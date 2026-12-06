import DashboardCard from '@/features/Hub/components/Card';
import type { IDashboardSummary } from '@/hooks/dashboardQueries';
import { reportUrl, useReportTicket } from '@/hooks/useReportTicket';
import DescriptionIcon from '@mui/icons-material/Description';
import {
    Alert,
    Autocomplete,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Skeleton,
    Stack,
    TextField,
    Typography,
    useTheme,
} from '@mui/material';
import type { PlotMouseEvent } from 'plotly.js';
import { useCallback, useMemo, useState } from 'react';
import type { DashboardControls } from '../hooks/useDashboardControls';
import { useReports, type ReportCell } from '../hooks/useReports';
import DashboardPlot from './DashboardPlot';
import ReportDrawer from './ReportDrawer';
import { reportsStrip, stripIndex } from './ReportsPlots';

export default function CardReports({
    projectId,
    summary,
    controls,
}: {
    projectId: string;
    summary: IDashboardSummary;
    controls: DashboardControls;
}) {
    const theme = useTheme();
    const combos = useMemo(() => summary.combos.reports ?? [], [summary.combos.reports]);
    const [comboChoice, setCombo] = useState<string | null>(null);
    const [selected, setSelected] = useState<ReportCell | null>(null);
    const [url, setUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const ticket = useReportTicket();

    const comboItem = combos.find((c) => c.key === comboChoice) ?? combos[0];
    const combo = comboItem?.key ?? '';
    const {
        cells,
        groups,
        loading,
        error: loadError,
    } = useReports(projectId, combo, controls, summary.coverage.subjects);
    const strip = useMemo(
        () => reportsStrip(cells, groups, theme.palette.action.disabledBackground),
        [cells, groups, theme.palette.action.disabledBackground]
    );
    const withReport = useMemo(() => cells.filter((c) => c.hasReport), [cells]);

    const requestUrl = useCallback(
        async (cell: ReportCell) => {
            const res = await ticket.mutateAsync({ projectId, datasetId: cell.datasetId as string });
            return reportUrl(res.path);
        },
        [ticket, projectId]
    );

    const handleOpen = useCallback(
        async (cell: ReportCell) => {
            if (!cell.hasReport || !cell.datasetId) return;
            setSelected(cell);
            setUrl(null);
            setError(null);
            try {
                setUrl(await requestUrl(cell));
            } catch {
                setError('Could not open this report. Try again.');
            }
        },
        [requestUrl]
    );

    const handleNewTab = useCallback(async () => {
        if (!selected) return;
        setError(null);
        try {
            // a fresh ticket on every open: tickets expire after 30 minutes
            window.open(await requestUrl(selected), '_blank', 'noopener,noreferrer');
        } catch {
            setError('Could not open this report in a new tab. Try again.');
        }
    }, [selected, requestUrl]);

    const handleClose = useCallback(() => {
        setSelected(null);
        setUrl(null);
        setError(null);
    }, []);

    const handleCellClick = useCallback(
        (e: Readonly<PlotMouseEvent>) => {
            const p = e.points[0] as unknown as { x?: unknown; y?: unknown } | undefined;
            if (typeof p?.x !== 'number' || typeof p.y !== 'number') return;
            const cell = cells[stripIndex(p.x, p.y, strip.width)];
            if (cell) void handleOpen(cell);
        },
        [cells, strip.width, handleOpen]
    );

    const title = selected
        ? [selected.subject, selected.session, comboItem?.app_name].filter(Boolean).join(' · ')
        : 'Report';

    const body = () => {
        if (loadError) return <Alert severity="warning">Could not load reports.</Alert>;
        if (loading) return <Skeleton variant="rectangular" height={60} />;
        if (cells.length === 0) return <Alert severity="info">No subjects to show.</Alert>;
        return (
            <>
                <DashboardPlot
                    data={strip.data}
                    layout={strip.layout}
                    onClick={handleCellClick}
                    height={strip.height}
                    filename="reports-coverage"
                />
                <Typography variant="caption" color="text.secondary">
                    {withReport.length} of {cells.length} subjects have a report. Click a filled cell to open it.
                </Typography>
            </>
        );
    };

    return (
        <DashboardCard title="Reports" titleIcon={<DescriptionIcon fontSize="inherit" />}>
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', my: 1 }}>
                {combos.length > 1 && (
                    <FormControl size="small" sx={{ minWidth: 160 }}>
                        <InputLabel id="reports-combo">App</InputLabel>
                        <Select
                            labelId="reports-combo"
                            label="App"
                            value={combo}
                            onChange={(e) => setCombo(e.target.value)}
                        >
                            {combos.map((c) => (
                                <MenuItem key={c.key} value={c.key}>
                                    {c.app_name} ({c.subjects})
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                )}
                <Autocomplete
                    size="small"
                    sx={{ minWidth: 200 }}
                    options={withReport}
                    value={null}
                    getOptionLabel={(c) => c.subject}
                    onChange={(_e, cell) => cell && void handleOpen(cell)}
                    renderInput={(params) => <TextField {...params} label="Find subject" />}
                />
            </Stack>
            {body()}
            <ReportDrawer
                open={!!selected}
                title={title}
                url={url}
                loading={ticket.isPending}
                error={error}
                onClose={handleClose}
                onOpenNewTab={() => void handleNewTab()}
            />
        </DashboardCard>
    );
}
