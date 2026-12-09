import DashboardCard from '@/features/Hub/components/Card';
import type { IDashboardSummary } from '@/hooks/dashboardQueries';
import BarChartIcon from '@mui/icons-material/BarChart';
import {
    Alert,
    Box,
    Button,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Skeleton,
    Stack,
    Typography,
} from '@mui/material';
import { useMemo, useState } from 'react';
import useSchemeTheme from '../hooks/useSchemeTheme';
import type { DashboardControls } from '../hooks/useDashboardControls';
import { useRoiStats, useRoiTables } from '../hooks/useRoiStats';
import DashboardCardBody from './DashboardCardBody';
import RunsNote from './RunsNote';
import CardTagControl from './CardTagControl';
import { useCardTags } from '../hooks/useCardTags';
import DashboardPlot from './DashboardPlot';
import { RANKED_TOP, rankedHeight, rankedTraces } from './RoiStatsPlots';

const NO_PARTS = { groups: false, ranked: false, effects: false };
const RANKING_PARTS = { groups: false, ranked: true, effects: false };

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
    const [measureChoice, setMeasure] = useState<string | null>(null);
    const [showAllFor, setShowAllFor] = useState<string | null>(null);

    const comboItem = combos.find((c) => c.key === comboChoice) ?? combos[0];
    const combo = comboItem?.key ?? '';
    const cardTags = useCardTags(controls, 'parcstats', comboItem);
    const listedTables = comboItem?.tables;
    const probe = useRoiTables(projectId, combo, listedTables);
    const table = tableChoice && probe.tables.includes(tableChoice) ? tableChoice : probe.tables[0] ?? '';

    const first = useRoiStats(projectId, combo, table, '', '', cardTags.cardControls, NO_PARTS);
    const measures = useMemo(() => first.file?.measures ?? [], [first.file]);
    const measure =
        measureChoice && measures.includes(measureChoice)
            ? measureChoice
            : measures.find((m) => m.toLowerCase().includes('thickness')) ?? measures[0] ?? '';

    const rankingKey = `${combo}|${table}|${measure}`;
    const showAll = showAllFor === rankingKey;

    const ranking = useRoiStats(projectId, combo, table, '', measure, cardTags.cardControls, RANKING_PARTS);
    const shownRanked = showAll ? ranking.ranked : ranking.ranked.slice(0, RANKED_TOP);
    const rankedPlot = useMemo(
        () =>
            rankedTraces(shownRanked, {
                color: theme.palette.primary.main,
                measure,
                selected: '',
                selectedColor: theme.palette.text.primary,
                outlierColor: theme.palette.warning.main,
            }),
        [shownRanked, theme.palette.primary.main, theme.palette.text.primary, theme.palette.warning.main, measure]
    );

    const body = () => {
        if (probe.error || ranking.error) return <Alert severity="warning">Could not load ROI statistics.</Alert>;
        if (probe.loading || ranking.loading) return <Skeleton variant="rectangular" height={320} />;
        if (!table) return <Alert severity="info">No ROI tables found for this app.</Alert>;
        return (
            <Stack sx={{ minWidth: 0 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ minHeight: 30 }}>
                    <Typography variant="subtitle2" noWrap>
                        {`All ROIs by median (${ranking.ranked.length})`}
                    </Typography>
                    {ranking.ranked.length > RANKED_TOP && (
                        <Button size="small" onClick={() => setShowAllFor(showAll ? null : rankingKey)}>
                            {showAll ? `Show top ${RANKED_TOP}` : `Show all ${ranking.ranked.length}`}
                        </Button>
                    )}
                </Stack>
                <DashboardPlot
                    data={rankedPlot.data}
                    layout={rankedPlot.layout}
                    height={rankedHeight(shownRanked.length)}
                    filename={`roi-ranked-${table}`}
                />
            </Stack>
        );
    };

    return (
        <DashboardCard title="ROI statistics" titleIcon={<BarChartIcon fontSize="inherit" />}>
            <DashboardCardBody
                helper="Each ROI's median across subjects, with the spread around it."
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
                    </>
                )}
            >
                <Box sx={{ minWidth: 0 }}>
                    {body()}
                    <RunsNote count={ranking.multipleRuns} />
                </Box>
            </DashboardCardBody>
        </DashboardCard>
    );
}
