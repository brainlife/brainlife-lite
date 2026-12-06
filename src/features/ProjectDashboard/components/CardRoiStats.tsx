import DashboardCard from '@/features/Hub/components/Card';
import type { IDashboardSummary } from '@/hooks/dashboardQueries';
import BarChartIcon from '@mui/icons-material/BarChart';
import {
    Alert,
    Autocomplete,
    Button,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Skeleton,
    Stack,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from '@mui/material';
import type { PlotMouseEvent } from 'plotly.js';
import { useCallback, useMemo, useState } from 'react';
import useSchemeTheme from '../hooks/useSchemeTheme';
import type { DashboardControls } from '../hooks/useDashboardControls';
import { useRoiStats, useRoiTables } from '../hooks/useRoiStats';
import DashboardPlot from './DashboardPlot';
import { distributionTraces, RANKED_TOP, rankedHeight, rankedTraces } from './RoiStatsPlots';

type View = 'distribution' | 'all';

export default function CardRoiStats({
    projectId,
    summary,
    controls,
}: {
    projectId: string;
    summary: IDashboardSummary;
    controls: DashboardControls;
}) {
    const theme = useSchemeTheme();
    const combos = useMemo(() => summary.combos.parcstats ?? [], [summary.combos.parcstats]);
    const [comboChoice, setCombo] = useState<string | null>(null);
    const [tableChoice, setTable] = useState<string | null>(null);
    const [roiChoice, setRoi] = useState<string | null>(null);
    const [measureChoice, setMeasure] = useState<string | null>(null);
    const [view, setView] = useState<View>('distribution');
    const [showAll, setShowAll] = useState(false);

    const combo = combos.find((c) => c.key === comboChoice)?.key ?? combos[0]?.key ?? '';
    const listedTables = combos.find((c) => c.key === combo)?.tables;
    const probe = useRoiTables(projectId, combo, listedTables);
    const table = tableChoice && probe.tables.includes(tableChoice) ? tableChoice : probe.tables[0] ?? '';
    const parts = useMemo(() => ({ groups: view === 'distribution', ranked: view === 'all' }), [view]);

    // the file's own lists decide the defaults; useRoiStats is called again below with the resolved names
    const first = useRoiStats(projectId, combo, table, '', '', controls, { groups: false, ranked: false });
    const rois = useMemo(() => first.file?.rois ?? [], [first.file]);
    const measures = useMemo(() => first.file?.measures ?? [], [first.file]);
    const roi = roiChoice && rois.includes(roiChoice) ? roiChoice : rois[0] ?? '';
    const measure =
        measureChoice && measures.includes(measureChoice)
            ? measureChoice
            : measures.find((m) => m.toLowerCase().includes('thickness')) ?? measures[0] ?? '';

    const stats = useRoiStats(projectId, combo, table, roi, measure, controls, parts);

    const highlighted = controls.highlightedSubject;
    const highlightColor = theme.palette.text.primary;
    const { setHighlightedSubject } = controls;

    const handlePointClick = useCallback(
        (e: Readonly<PlotMouseEvent>) => {
            const subject = (e.points[0] as unknown as { customdata?: unknown } | undefined)?.customdata;
            if (typeof subject !== 'string') return;
            setHighlightedSubject(subject === highlighted ? null : subject);
        },
        [setHighlightedSubject, highlighted]
    );

    const distribution = useMemo(
        () =>
            distributionTraces(stats.groups, stats.kind === 'numeric', {
                highlighted,
                highlightColor,
                measure,
            }),
        [stats.groups, stats.kind, highlighted, highlightColor, measure]
    );
    const shown = showAll ? stats.ranked : stats.ranked.slice(0, RANKED_TOP);
    const rankedPlot = useMemo(
        () => rankedTraces(shown, theme.palette.primary.main, measure),
        [shown, theme.palette.primary.main, measure]
    );

    const body = () => {
        if (probe.error || stats.error) return <Alert severity="warning">Could not load ROI statistics.</Alert>;
        if (probe.loading || stats.loading) return <Skeleton variant="rectangular" height={320} />;
        if (!table) return <Alert severity="info">No ROI tables found for this app.</Alert>;
        if (view === 'all')
            return (
                <>
                    <DashboardPlot
                        data={rankedPlot.data}
                        layout={rankedPlot.layout}
                        height={rankedHeight(shown.length)}
                        filename={`roi-ranked-${table}`}
                    />
                    {stats.ranked.length > RANKED_TOP && (
                        <Button size="small" onClick={() => setShowAll((v) => !v)}>
                            {showAll ? `Show top ${RANKED_TOP}` : `Show all ${stats.ranked.length}`}
                        </Button>
                    )}
                </>
            );
        if (!distribution.data.length) return <Alert severity="info">No values for this ROI and measure.</Alert>;
        return (
            <DashboardPlot
                data={distribution.data}
                layout={distribution.layout}
                onClick={handlePointClick}
                aspect={0.45}
                heightRange={[260, 440]}
                filename={`roi-${roi}`}
            />
        );
    };

    return (
        <DashboardCard title="ROI statistics" titleIcon={<BarChartIcon fontSize="inherit" />}>
            <Typography variant="body2" color="text.secondary" sx={{ my: 1 }}>
                {roi || 'An ROI'} across subjects. Click a point to highlight a subject.
            </Typography>
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', mb: 1 }}>
                {combos.length > 1 && (
                    <FormControl size="small" sx={{ minWidth: 160 }}>
                        <InputLabel id="roi-combo">App</InputLabel>
                        <Select
                            labelId="roi-combo"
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
                {probe.tables.length > 1 && (
                    <FormControl size="small" sx={{ minWidth: 120 }}>
                        <InputLabel id="roi-table">Table</InputLabel>
                        <Select
                            labelId="roi-table"
                            label="Table"
                            value={table}
                            onChange={(e) => setTable(e.target.value)}
                        >
                            {probe.tables.map((t) => (
                                <MenuItem key={t} value={t}>
                                    {t}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                )}
                {view === 'distribution' && (
                    <Autocomplete
                        size="small"
                        disableClearable
                        options={rois}
                        value={roi}
                        onChange={(_e, value) => setRoi(value)}
                        renderInput={(params) => <TextField {...params} label="ROI" />}
                        sx={{ minWidth: 220 }}
                    />
                )}
                <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel id="roi-measure">Measure</InputLabel>
                    <Select
                        labelId="roi-measure"
                        label="Measure"
                        value={measure}
                        onChange={(e) => setMeasure(e.target.value)}
                    >
                        {measures.map((m) => (
                            <MenuItem key={m} value={m}>
                                {m}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
                <ToggleButtonGroup
                    size="small"
                    exclusive
                    value={view}
                    onChange={(_e, next: View | null) => next && setView(next)}
                >
                    <ToggleButton value="distribution">Distribution</ToggleButton>
                    <ToggleButton value="all">All ROIs</ToggleButton>
                </ToggleButtonGroup>
            </Stack>
            {body()}
        </DashboardCard>
    );
}
