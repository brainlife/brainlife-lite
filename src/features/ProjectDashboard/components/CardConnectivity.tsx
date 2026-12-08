import DashboardCard from '@/features/Hub/components/Card';
import type { IDashboardSummary } from '@/hooks/dashboardQueries';
import HubIcon from '@mui/icons-material/Hub';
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
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from '@mui/material';
import type { PlotMouseEvent } from 'plotly.js';
import { useCallback, useMemo, useState } from 'react';
import useElementSize from '../hooks/useElementSize';
import useSchemeTheme from '../hooks/useSchemeTheme';
import type { DashboardControls } from '../hooks/useDashboardControls';
import {
    nodeStrength,
    strongestEdge,
    useConnectivity,
    useConnectivityEdge,
    type EdgeCell,
} from '../hooks/useConnectivity';
import {
    edgeName,
    edgeTraces,
    matrixTrace,
    rankNodes,
    selectedCellTrace,
    strengthTraces,
    STRENGTH_TOP,
} from './ConnectivityPlots';
import DashboardCardBody from './DashboardCardBody';
import RunsNote from './RunsNote';
import CardTagControl from './CardTagControl';
import { useCardTags } from '../hooks/useCardTags';
import DashboardPlot from './DashboardPlot';

/** Share of the plot area the square matrix takes (at least MATRIX_MIN px); the linked panels take the rest. */
const MATRIX_SHARE = 0.45;
const MATRIX_MIN = 420;
/** Plot-area width from which the linked panels sit beside the matrix (else below it). */
const BESIDE_WIDTH = 640;
/** Matrix width under which it drops its tick labels. */
const COMPACT_MATRIX = 300;
const PANEL_MIN_HEIGHT = 150;

const defaultMatrix = (matrices: string[]) =>
    matrices.find((m) => m.toLowerCase().includes('count')) ?? matrices[0] ?? '';

/**
 * Connectivity of one stack: the median (or group-difference) matrix, and linked to it the picked edge across
 * subjects (the strongest edge until a cell is clicked) and the nodes ranked by strength.
 */
export default function CardConnectivity({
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
    const combos = useMemo(() => summary.combos.conmat ?? [], [summary.combos.conmat]);
    const [comboChoice, setCombo] = useState<string | null>(null);
    const [stackChoice, setStack] = useState<string | null>(null);
    const [matrixChoice, setMatrix] = useState<string | null>(null);
    const [showDifference, setShowDifference] = useState(true);
    const [pickedCell, setPickedCell] = useState<EdgeCell | null>(null);
    const [showAll, setShowAll] = useState(false);

    const comboItem = combos.find((c) => c.key === comboChoice) ?? combos[0];
    const combo = comboItem?.key ?? '';
    const cardTags = useCardTags(controls, 'conmat', comboItem);
    const stacks = useMemo(() => comboItem?.stacks ?? [], [comboItem]);
    const stack = stacks.find((s) => s.labelHash === stackChoice) ?? stacks[0];
    const matrix = stack?.matrices.includes(matrixChoice ?? '')
        ? (matrixChoice as string)
        : defaultMatrix(stack?.matrices ?? []);
    const labelHash = stack?.labelHash ?? '';

    const conn = useConnectivity(projectId, combo, labelHash, matrix, cardTags.cardControls, {
        difference: showDifference,
    });
    const { labels, n } = conn;
    const shownMatrix = conn.differenceMode ? conn.difference : conn.median;
    const strongest = useMemo(() => (shownMatrix ? strongestEdge(shownMatrix, n) : null), [shownMatrix, n]);
    const cell = pickedCell && pickedCell.i < n && pickedCell.j < n ? pickedCell : strongest;
    const edge = useConnectivityEdge(projectId, combo, labelHash, matrix, cardTags.cardControls, cell);

    const highlighted = controls.highlightedSubject;
    const highlightColor = theme.palette.text.primary;
    const { setHighlightedSubject } = controls;

    const reset = () => {
        setPickedCell(null);
        setShowAll(false);
    };
    const handleComboChange = (value: string) => {
        setCombo(value);
        setStack(null);
        setMatrix(null);
        reset();
    };
    const handleStackChange = (value: string) => {
        setStack(value);
        setMatrix(null);
        reset();
    };
    const handleMatrixChange = (value: string) => {
        setMatrix(value);
        reset();
    };

    const handleCellClick = useCallback((e: Readonly<PlotMouseEvent>) => {
        const p = e.points[0] as unknown as { x?: unknown; y?: unknown } | undefined;
        if (typeof p?.x !== 'number' || typeof p.y !== 'number') return;
        setPickedCell({ i: p.y, j: p.x });
    }, []);
    const handlePointClick = useCallback(
        (e: Readonly<PlotMouseEvent>) => {
            const subject = (e.points[0] as unknown as { customdata?: unknown } | undefined)?.customdata;
            if (typeof subject !== 'string') return;
            setHighlightedSubject(subject === highlighted ? null : subject);
        },
        [setHighlightedSubject, highlighted]
    );

    const beside = plotsWidth === 0 || plotsWidth >= BESIDE_WIDTH;
    const matrixWidth = beside ? Math.max(plotsWidth * MATRIX_SHARE, MATRIX_MIN) : plotsWidth;
    const compactMatrix = matrixWidth > 0 && matrixWidth < COMPACT_MATRIX;
    const heatmap = useMemo(() => {
        if (!shownMatrix) return null;
        const plot = matrixTrace(shownMatrix, n, labels, conn.differenceMode, compactMatrix);
        return cell ? { ...plot, data: [...plot.data, selectedCellTrace(cell, highlightColor)] } : plot;
    }, [shownMatrix, n, labels, conn.differenceMode, compactMatrix, cell, highlightColor]);
    const edgeLabel = cell ? edgeName(labels, cell.i, cell.j) : '';
    const edgePlot = useMemo(
        () =>
            edgeTraces(edge.edge, {
                highlighted,
                highlightColor,
                valueLabel: matrix,
                splitColumn: controls.splitColumn,
            }),
        [edge.edge, highlighted, highlightColor, matrix, controls.splitColumn]
    );
    const ranked = useMemo(
        () => (shownMatrix ? rankNodes(nodeStrength(shownMatrix, n), labels, conn.differenceMode) : []),
        [shownMatrix, n, labels, conn.differenceMode]
    );
    const shownNodes = showAll ? ranked : ranked.slice(0, STRENGTH_TOP);
    const strengthPlot = useMemo(
        () => strengthTraces(shownNodes, theme.palette.primary.main),
        [shownNodes, theme.palette.primary.main]
    );

    const edgePanel = () => {
        if (edge.error) return <Alert severity="warning">Could not load this edge.</Alert>;
        if (edge.loading) return <Skeleton variant="rectangular" height={PANEL_MIN_HEIGHT} />;
        if (!edgePlot.data.length) return <Alert severity="info">No values for this edge.</Alert>;
        return (
            <DashboardPlot
                data={edgePlot.data}
                layout={edgePlot.layout}
                onClick={handlePointClick}
                height={PANEL_MIN_HEIGHT}
                filename={`edge-${edgeLabel}`}
            />
        );
    };

    const body = () => {
        if (!stack) return <Alert severity="info">This summary has no connectivity stack information.</Alert>;
        if (conn.tooLarge)
            return (
                <Alert severity="info">
                    {conn.differenceMode
                        ? 'A group has more than 2000 subjects; narrow the filter or show the median to compare groups.'
                        : 'More than 2000 subjects are shown; narrow the filter or clear it to see their median.'}
                </Alert>
            );
        if (conn.error) return <Alert severity="warning">Could not load connectivity.</Alert>;
        if (conn.loading) return <Skeleton variant="rectangular" height={320} />;
        if (!heatmap) return <Alert severity="info">No connectivity values.</Alert>;
        return (
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: beside
                        ? `minmax(0, min(max(${MATRIX_SHARE * 100}%, ${MATRIX_MIN}px), ${heatmap.maxWidth}px)) minmax(0, 1fr)`
                        : 'minmax(0, 1fr)',
                    gap: 2,
                    flex: '1 1 auto',
                }}
            >
                <Stack sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle2" noWrap>
                        {conn.differenceMode
                            ? `${conn.differenceNames?.[1]} − ${conn.differenceNames?.[0]} (median difference)`
                            : `Median ${matrix}`}
                    </Typography>
                    <DashboardPlot
                        data={heatmap.data}
                        layout={heatmap.layout}
                        onClick={handleCellClick}
                        height={heatmap.heightFor}
                        filename={conn.differenceMode ? 'connectivity-difference' : `connectivity-${matrix}`}
                    />
                </Stack>
                <Stack spacing={1} sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle2" noWrap title={edgeLabel}>
                        {edgeLabel ? `${edgeLabel} across subjects` : 'Edge across subjects'}
                        {!pickedCell && edgeLabel && ' (strongest)'}
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', flex: '1 1 auto' }}>{edgePanel()}</Box>
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                        <Typography variant="subtitle2" noWrap>
                            Node strength{showAll ? '' : `, top ${Math.min(STRENGTH_TOP, ranked.length)}`}
                        </Typography>
                        {ranked.length > STRENGTH_TOP && (
                            <Button size="small" onClick={() => setShowAll((v) => !v)}>
                                {showAll ? `Show top ${STRENGTH_TOP}` : `Show all ${ranked.length}`}
                            </Button>
                        )}
                    </Stack>
                    <Box sx={{ display: 'flex', flexDirection: 'column', flex: '1 1 auto' }}>
                        <DashboardPlot
                            data={strengthPlot.data}
                            layout={strengthPlot.layout}
                            height={PANEL_MIN_HEIGHT}
                            filename={`node-strength-${matrix}`}
                        />
                    </Box>
                </Stack>
            </Box>
        );
    };

    return (
        <DashboardCard title="Connectivity" titleIcon={<HubIcon fontSize="inherit" />}>
            <DashboardCardBody
                helper={`Click a matrix cell to see that edge across subjects.${stacks.length > 1 ? ' Stacks with different region labels are never mixed.' : ''}`}
                controls={(side) => (
                    <>
                        <CardTagControl tags={cardTags} controls={controls} />
                        {combos.length > 1 && (
                            <FormControl size="small" sx={{ minWidth: 160 }}>
                                <InputLabel id="conn-combo">App</InputLabel>
                                <Select
                                    labelId="conn-combo"
                                    label="App"
                                    value={combo}
                                    onChange={(e) => handleComboChange(e.target.value)}
                                >
                                    {combos.map((c) => (
                                        <MenuItem key={c.key} value={c.key}>
                                            {c.app_name} ({c.subjects})
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        )}
                        {stacks.length > 1 && (
                            <FormControl size="small" sx={{ minWidth: 200 }}>
                                <InputLabel id="conn-stack">Label set</InputLabel>
                                <Select
                                    labelId="conn-stack"
                                    label="Label set"
                                    value={labelHash}
                                    onChange={(e) => handleStackChange(e.target.value)}
                                >
                                    {stacks.map((s) => (
                                        <MenuItem key={s.labelHash} value={s.labelHash}>
                                            {s.labels} regions ({s.subjects} subjects)
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        )}
                        {(stack?.matrices.length ?? 0) > 1 && (
                            <FormControl size="small" sx={{ minWidth: 140 }}>
                                <InputLabel id="conn-matrix">Matrix</InputLabel>
                                <Select
                                    labelId="conn-matrix"
                                    label="Matrix"
                                    value={matrix}
                                    onChange={(e) => handleMatrixChange(e.target.value)}
                                >
                                    {stack?.matrices.map((m) => (
                                        <MenuItem key={m} value={m}>
                                            {m}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        )}
                        {conn.differenceAvailable && (
                            <ToggleButtonGroup
                                size="small"
                                exclusive
                                orientation={side ? 'vertical' : 'horizontal'}
                                value={showDifference ? 'difference' : 'median'}
                                onChange={(_e, next: string | null) => next && setShowDifference(next === 'difference')}
                            >
                                <ToggleButton value="difference">Group difference</ToggleButton>
                                <ToggleButton value="median">Median</ToggleButton>
                            </ToggleButtonGroup>
                        )}
                    </>
                )}
            >
                <Box ref={plotsRef} sx={{ flex: '1 1 auto', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                    {body()}
                    <RunsNote count={conn.multipleRuns} />
                </Box>
            </DashboardCardBody>
        </DashboardCard>
    );
}
