import DashboardCard from '@/features/Hub/components/Card';
import type { IDashboardSummary } from '@/hooks/dashboardQueries';
import BarChartIcon from '@mui/icons-material/BarChart';
import {
    Alert,
    Autocomplete,
    Box,
    Button,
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
import { type ReactNode, useCallback, useMemo, useState } from 'react';
import useElementSize from '../hooks/useElementSize';
import useSchemeTheme from '../hooks/useSchemeTheme';
import type { DashboardControls } from '../hooks/useDashboardControls';
import { useRoiStats, useRoiTables } from '../hooks/useRoiStats';
import DashboardCardBody from './DashboardCardBody';
import RunsNote from './RunsNote';
import CardTagControl from './CardTagControl';
import { useCardTags } from '../hooks/useCardTags';
import DashboardPlot from './DashboardPlot';
import {
    distributionTraces,
    effectTraces,
    RANKED_TOP,
    rankedHeight,
    rankedTraces,
    roiPanelLayout,
} from './RoiStatsPlots';

const NO_PARTS = { groups: false, ranked: false, effects: false };
const RANKING_PARTS = { groups: false, ranked: true, effects: true };
const DISTRIBUTION_PARTS = { groups: true, ranked: false, effects: false };
const DISTRIBUTION_ASPECT = 0.38;
const DISTRIBUTION_RANGE: [number, number] = [240, 380];

function Panel({
    area,
    title,
    action,
    children,
}: {
    area: string;
    title: string;
    action?: ReactNode;
    children: ReactNode;
}) {
    return (
        <Stack sx={{ gridArea: area, minWidth: 0 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ minHeight: 30 }}>
                <Typography variant="subtitle2" noWrap title={title}>
                    {title}
                </Typography>
                {action}
            </Stack>
            <Box sx={{ display: 'flex', flexDirection: 'column', flex: '1 1 auto' }}>{children}</Box>
        </Stack>
    );
}

/**
 * ROI statistics of one table and measure, in three linked panels: every ROI ranked by median (click one to select
 * it), the selected ROI's distribution by split group, and the split's effect on each ROI. Descriptive only.
 */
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
    const [plotsRef, { width: plotsWidth }] = useElementSize<HTMLDivElement>();
    const combos = useMemo(() => summary.combos.parcstats ?? [], [summary.combos.parcstats]);
    const [comboChoice, setCombo] = useState<string | null>(null);
    const [tableChoice, setTable] = useState<string | null>(null);
    const [roiChoice, setRoi] = useState<string | null>(null);
    const [measureChoice, setMeasure] = useState<string | null>(null);
    // "Show all" holds for the combo, table and measure it was clicked on; another choice starts at the top N again
    const [showAllFor, setShowAllFor] = useState<string | null>(null);

    const comboItem = combos.find((c) => c.key === comboChoice) ?? combos[0];
    const combo = comboItem?.key ?? '';
    const cardTags = useCardTags(controls, 'parcstats', comboItem);
    const listedTables = comboItem?.tables;
    const probe = useRoiTables(projectId, combo, listedTables);
    const table = tableChoice && probe.tables.includes(tableChoice) ? tableChoice : probe.tables[0] ?? '';

    // the file's own lists decide the defaults; useRoiStats is called again below with the resolved names
    const first = useRoiStats(projectId, combo, table, '', '', cardTags.cardControls, NO_PARTS);
    const rois = useMemo(() => first.file?.rois ?? [], [first.file]);
    const measures = useMemo(() => first.file?.measures ?? [], [first.file]);
    const measure =
        measureChoice && measures.includes(measureChoice)
            ? measureChoice
            : measures.find((m) => m.toLowerCase().includes('thickness')) ?? measures[0] ?? '';

    const rankingKey = `${combo}|${table}|${measure}`;
    const showAll = showAllFor === rankingKey;

    // until one is picked, the ROI with the highest median (the top of the ranked panel)
    const ranking = useRoiStats(projectId, combo, table, '', measure, cardTags.cardControls, RANKING_PARTS);
    const roi = roiChoice && rois.includes(roiChoice) ? roiChoice : ranking.ranked[0]?.roi ?? rois[0] ?? '';
    const stats = useRoiStats(projectId, combo, table, roi, measure, cardTags.cardControls, DISTRIBUTION_PARTS);

    const highlighted = controls.highlightedSubject;
    const highlightColor = theme.palette.text.primary;
    const { setHighlightedSubject, splitColumn } = controls;

    const handlePointClick = useCallback(
        (e: Readonly<PlotMouseEvent>) => {
            const subject = (e.points[0] as unknown as { customdata?: unknown } | undefined)?.customdata;
            if (typeof subject !== 'string') return;
            setHighlightedSubject(subject === highlighted ? null : subject);
        },
        [setHighlightedSubject, highlighted]
    );
    const handleRoiClick = useCallback(
        (e: Readonly<PlotMouseEvent>) => {
            const name = e.points[0]?.y;
            if (typeof name === 'string' && rois.includes(name)) setRoi(name);
        },
        [rois]
    );

    const distribution = useMemo(
        () =>
            distributionTraces(stats.groups, stats.kind === 'numeric', {
                highlighted,
                highlightColor,
                measure,
                splitColumn,
            }),
        [stats.groups, stats.kind, highlighted, highlightColor, measure, splitColumn]
    );
    const shownRanked = showAll ? ranking.ranked : ranking.ranked.slice(0, RANKED_TOP);
    const shownEffects = showAll ? ranking.effects.rows : ranking.effects.rows.slice(0, RANKED_TOP);
    const listHeight = rankedHeight(Math.max(shownRanked.length, shownEffects.length));
    const rankedPlot = useMemo(
        () =>
            rankedTraces(shownRanked, {
                color: theme.palette.primary.main,
                measure,
                selected: roi,
                selectedColor: highlightColor,
                outlierColor: theme.palette.warning.main,
            }),
        [shownRanked, theme.palette.primary.main, theme.palette.warning.main, measure, roi, highlightColor]
    );
    const effectPlot = useMemo(
        () =>
            effectTraces(
                { ...ranking.effects, rows: shownEffects },
                {
                    color: theme.palette.primary.main,
                    mutedColor: theme.palette.text.disabled,
                    selected: roi,
                    selectedColor: highlightColor,
                }
            ),
        [ranking.effects, shownEffects, theme.palette.primary.main, theme.palette.text.disabled, roi, highlightColor]
    );

    const hasEffects = ranking.effects.kind !== 'none';
    const layout = roiPanelLayout(plotsWidth, hasEffects);
    const tall = layout.areas === '"a b c"';
    const effectTitle =
        ranking.effects.kind === 'd'
            ? `Group effect per ROI: ${ranking.effects.names[1]} vs ${ranking.effects.names[0]}`
            : ranking.effects.kind === 'r'
              ? `Correlation with ${splitColumn} per ROI`
              : 'Group effect per ROI';

    const body = () => {
        if (probe.error || ranking.error) return <Alert severity="warning">Could not load ROI statistics.</Alert>;
        if (probe.loading || ranking.loading) return <Skeleton variant="rectangular" height={320} />;
        if (!table) return <Alert severity="info">No ROI tables found for this app.</Alert>;
        return (
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${layout.columns}, minmax(0, 1fr))`,
                    gridTemplateAreas: layout.areas,
                    columnGap: 2,
                    rowGap: 1,
                }}
            >
                <Panel
                    area="a"
                    title={`All ROIs by median (${ranking.ranked.length})`}
                    action={
                        Math.max(ranking.ranked.length, ranking.effects.rows.length) > RANKED_TOP && (
                            <Button size="small" onClick={() => setShowAllFor(showAll ? null : rankingKey)}>
                                {showAll ? `Show top ${RANKED_TOP}` : `Show all ${ranking.ranked.length}`}
                            </Button>
                        )
                    }
                >
                    <DashboardPlot
                        data={rankedPlot.data}
                        layout={rankedPlot.layout}
                        onClick={handleRoiClick}
                        height={listHeight}
                        filename={`roi-ranked-${table}`}
                    />
                </Panel>
                <Panel area="b" title={splitColumn ? `${roi} by ${splitColumn}` : `${roi} across subjects`}>
                    {distribution.data.length ? (
                        <DashboardPlot
                            data={distribution.data}
                            layout={distribution.layout}
                            onClick={handlePointClick}
                            {...(tall
                                ? { height: listHeight }
                                : { aspect: DISTRIBUTION_ASPECT, heightRange: DISTRIBUTION_RANGE })}
                            filename={`roi-${roi}`}
                        />
                    ) : (
                        <Alert severity="info">No values for this ROI and measure.</Alert>
                    )}
                </Panel>
                <Panel area="c" title={effectTitle}>
                    {hasEffects && shownEffects.length ? (
                        <DashboardPlot
                            data={effectPlot.data}
                            layout={effectPlot.layout}
                            onClick={handleRoiClick}
                            height={listHeight}
                            filename={`roi-effect-${table}`}
                        />
                    ) : (
                        <Alert severity="info">{ranking.effects.note || 'No group effect to show.'}</Alert>
                    )}
                </Panel>
            </Box>
        );
    };

    return (
        <DashboardCard title="ROI statistics" titleIcon={<BarChartIcon fontSize="inherit" />}>
            <DashboardCardBody
                helper="Click an ROI in the ranked or effect panel to see its distribution; click a point to highlight a subject. Effects are descriptive (no p-values)."
                controls={() => (
                    <>
                        <CardTagControl tags={cardTags} controls={controls} />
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
                        <Autocomplete
                            size="small"
                            disableClearable
                            options={rois}
                            value={roi}
                            onChange={(_e, value) => setRoi(value)}
                            renderInput={(params) => <TextField {...params} label="ROI" />}
                            sx={{ minWidth: 220 }}
                        />
                    </>
                )}
            >
                <Box ref={plotsRef} sx={{ minWidth: 0 }}>
                    {body()}
                    <RunsNote count={stats.multipleRuns} />
                </Box>
            </DashboardCardBody>
        </DashboardCard>
    );
}
