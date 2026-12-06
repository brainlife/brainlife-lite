import DashboardCard from '@/features/Hub/components/Card';
import type { IDashboardSummary } from '@/hooks/dashboardQueries';
import HubIcon from '@mui/icons-material/Hub';
import {
    Alert,
    Button,
    FormControl,
    FormHelperText,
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
import useSchemeTheme from '../hooks/useSchemeTheme';
import type { DashboardControls } from '../hooks/useDashboardControls';
import { nodeStrength, useConnectivity, type ConnectivityView } from '../hooks/useConnectivity';
import {
    edgeName,
    edgeTraces,
    matrixTrace,
    rankNodes,
    strengthHeight,
    strengthTraces,
    STRENGTH_TOP,
} from './ConnectivityPlots';
import DashboardPlot from './DashboardPlot';

const defaultMatrix = (matrices: string[]) =>
    matrices.find((m) => m.toLowerCase().includes('count')) ?? matrices[0] ?? '';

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
    const combos = useMemo(() => summary.combos.conmat ?? [], [summary.combos.conmat]);
    const [comboChoice, setCombo] = useState<string | null>(null);
    const [stackChoice, setStack] = useState<string | null>(null);
    const [matrixChoice, setMatrix] = useState<string | null>(null);
    const [view, setView] = useState<ConnectivityView>('median');
    const [edgeCell, setEdgeCell] = useState<{ i: number; j: number } | null>(null);
    const [showAll, setShowAll] = useState(false);

    const comboItem = combos.find((c) => c.key === comboChoice) ?? combos[0];
    const combo = comboItem?.key ?? '';
    const stacks = useMemo(() => comboItem?.stacks ?? [], [comboItem]);
    const stack = stacks.find((s) => s.labelHash === stackChoice) ?? stacks[0];
    const matrix = stack?.matrices.includes(matrixChoice ?? '')
        ? (matrixChoice as string)
        : defaultMatrix(stack?.matrices ?? []);

    const conn = useConnectivity(projectId, combo, stack?.labelHash ?? '', matrix, controls, {
        view,
        edge: edgeCell,
    });
    const { labels, n } = conn;
    const shownMatrix = conn.differenceMode ? conn.difference : conn.median;

    const highlighted = controls.highlightedSubject;
    const { setHighlightedSubject } = controls;

    const reset = () => {
        setEdgeCell(null);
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
        setEdgeCell({ i: p.y, j: p.x });
        setView('edge');
    }, []);
    const handlePointClick = useCallback(
        (e: Readonly<PlotMouseEvent>) => {
            const subject = (e.points[0] as unknown as { customdata?: unknown } | undefined)?.customdata;
            if (typeof subject !== 'string') return;
            setHighlightedSubject(subject === highlighted ? null : subject);
        },
        [setHighlightedSubject, highlighted]
    );

    const heatmap = useMemo(
        () => (shownMatrix ? matrixTrace(shownMatrix, n, labels, conn.differenceMode) : null),
        [shownMatrix, n, labels, conn.differenceMode]
    );
    const edgeLabel = edgeCell ? edgeName(labels, edgeCell.i, edgeCell.j) : '';
    const edgePlot = useMemo(
        () => edgeTraces(conn.edgeResult, { highlighted, highlightColor: theme.palette.text.primary, edgeLabel }),
        [conn.edgeResult, highlighted, theme.palette.text.primary, edgeLabel]
    );
    const ranked = useMemo(
        () => (shownMatrix ? rankNodes(nodeStrength(shownMatrix, n), labels) : []),
        [shownMatrix, n, labels]
    );
    const shown = showAll ? ranked : ranked.slice(0, STRENGTH_TOP);
    const strengthPlot = useMemo(
        () => strengthTraces(shown, theme.palette.primary.main),
        [shown, theme.palette.primary.main]
    );

    const body = () => {
        if (!stack) return <Alert severity="info">This summary has no connectivity stack information.</Alert>;
        if (view !== 'edge' && conn.tooLarge)
            return (
                <Alert severity="info">A group has more than 2000 subjects; narrow the filter to compare groups.</Alert>
            );
        if (conn.error) return <Alert severity="warning">Could not load connectivity.</Alert>;
        if (conn.loading) return <Skeleton variant="rectangular" height={320} />;
        if (view === 'edge') {
            if (!edgeCell) return <Alert severity="info">Click a cell of the matrix to pick an edge.</Alert>;
            if (!edgePlot.data.length) return <Alert severity="info">No values for this edge.</Alert>;
            return (
                <DashboardPlot
                    data={edgePlot.data}
                    layout={edgePlot.layout}
                    onClick={handlePointClick}
                    height={380}
                    filename={`edge-${edgeLabel}`}
                />
            );
        }
        if (!heatmap) return <Alert severity="info">No connectivity values.</Alert>;
        if (view === 'strength')
            return (
                <>
                    <DashboardPlot
                        data={strengthPlot.data}
                        layout={strengthPlot.layout}
                        height={strengthHeight(shown.length)}
                        filename={`node-strength-${matrix}`}
                    />
                    {ranked.length > STRENGTH_TOP && (
                        <Button size="small" onClick={() => setShowAll((v) => !v)}>
                            {showAll ? `Show top ${STRENGTH_TOP}` : `Show all ${ranked.length}`}
                        </Button>
                    )}
                </>
            );
        return (
            <>
                {conn.differenceMode && (
                    <Typography variant="body2" color="text.secondary">
                        {conn.differenceNames?.[1]} − {conn.differenceNames?.[0]} (median difference)
                    </Typography>
                )}
                <DashboardPlot
                    data={heatmap.data}
                    layout={heatmap.layout}
                    onClick={handleCellClick}
                    height={560}
                    filename={conn.differenceMode ? 'connectivity-difference' : `connectivity-${matrix}`}
                />
            </>
        );
    };

    return (
        <DashboardCard title="Connectivity" titleIcon={<HubIcon fontSize="inherit" />}>
            <Typography variant="body2" color="text.secondary" sx={{ my: 1 }}>
                {view === 'edge' && edgeLabel ? edgeLabel : 'Edge i–j across subjects'}. Click a matrix cell to pick an
                edge.
            </Typography>
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', mb: 1 }}>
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
                            value={stack?.labelHash ?? ''}
                            onChange={(e) => handleStackChange(e.target.value)}
                        >
                            {stacks.map((s) => (
                                <MenuItem key={s.labelHash} value={s.labelHash}>
                                    {s.labels} regions ({s.subjects} subjects)
                                </MenuItem>
                            ))}
                        </Select>
                        <FormHelperText>Stacks with different region labels are never mixed</FormHelperText>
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
                <ToggleButtonGroup
                    size="small"
                    exclusive
                    value={view}
                    onChange={(_e, next: ConnectivityView | null) => next && setView(next)}
                >
                    <ToggleButton value="median">
                        {conn.differenceMode ? 'Group difference' : 'Median matrix'}
                    </ToggleButton>
                    <ToggleButton value="edge">Edge</ToggleButton>
                    <ToggleButton value="strength">Node strength</ToggleButton>
                </ToggleButtonGroup>
            </Stack>
            {body()}
        </DashboardCard>
    );
}
