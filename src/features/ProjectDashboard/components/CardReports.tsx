import DashboardCard from '@/features/Hub/components/Card';
import type { IDashboardSummary } from '@/hooks/dashboardQueries';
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
} from '@mui/material';
import type { PlotMouseEvent } from 'plotly.js';
import { useCallback, useMemo, useState } from 'react';
import useSchemeTheme from '../hooks/useSchemeTheme';
import type { DashboardControls } from '../hooks/useDashboardControls';
import { useReports } from '../hooks/useReports';
import { useReportViewer } from '../hooks/useReportViewer';
import DashboardPlot from './DashboardPlot';
import RunsNote from './RunsNote';
import CardTagControl from './CardTagControl';
import { useCardTags } from '../hooks/useCardTags';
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
    const theme = useSchemeTheme();
    const combos = useMemo(() => summary.combos.reports ?? [], [summary.combos.reports]);
    const [comboChoice, setCombo] = useState<string | null>(null);
    const viewer = useReportViewer(projectId);
    const { selected, open: handleOpen, close: handleClose } = viewer;

    const comboItem = combos.find((c) => c.key === comboChoice) ?? combos[0];
    const combo = comboItem?.key ?? '';
    const cardTags = useCardTags(controls, 'reports', comboItem);
    const {
        cells,
        groups,
        multipleRuns,
        loading,
        error: loadError,
    } = useReports(projectId, combo, cardTags.cardControls, summary.coverage.subjects);
    const strip = useMemo(
        () => reportsStrip(cells, groups, theme.palette.action.disabledBackground),
        [cells, groups, theme.palette.action.disabledBackground]
    );
    const withReport = useMemo(() => cells.filter((c) => c.hasReport), [cells]);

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
                <CardTagControl tags={cardTags} controls={controls} />
            </Stack>
            {body()}
            <RunsNote count={multipleRuns} />
            <ReportDrawer
                open={!!selected}
                title={title}
                frameUrl={viewer.frameUrl}
                linkUrl={viewer.linkUrl}
                loading={viewer.pending}
                error={viewer.error}
                onClose={handleClose}
            />
        </DashboardCard>
    );
}
