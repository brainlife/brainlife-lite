import DashboardCard from '@/features/Hub/components/Card';
import type { IDashboardSummary } from '@/hooks/dashboardQueries';
import HubIcon from '@mui/icons-material/Hub';
import {
    Alert,
    Box,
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
import { useMemo, useState } from 'react';
import useElementSize from '../hooks/useElementSize';
import type { DashboardControls } from '../hooks/useDashboardControls';
import { useConnectivity } from '../hooks/useConnectivity';
import { matrixTrace } from './ConnectivityPlots';
import DashboardCardBody from './DashboardCardBody';
import RunsNote from './RunsNote';
import CardTagControl from './CardTagControl';
import { useCardTags } from '../hooks/useCardTags';
import DashboardPlot from './DashboardPlot';

const COMPACT_MATRIX = 300;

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
    const [plotsRef, { width: plotsWidth }] = useElementSize<HTMLDivElement>();
    const combos = useMemo(() => summary.combos.conmat ?? [], [summary.combos.conmat]);
    const [comboChoice, setCombo] = useState<string | null>(null);
    const [stackChoice, setStack] = useState<string | null>(null);
    const [matrixChoice, setMatrix] = useState<string | null>(null);
    const [showDifference, setShowDifference] = useState(true);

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
    const handleComboChange = (value: string) => {
        setCombo(value);
        setStack(null);
        setMatrix(null);
    };
    const handleStackChange = (value: string) => {
        setStack(value);
        setMatrix(null);
    };

    const compactMatrix = plotsWidth > 0 && plotsWidth < COMPACT_MATRIX;
    const heatmap = useMemo(
        () => (shownMatrix ? matrixTrace(shownMatrix, n, labels, conn.differenceMode, compactMatrix) : null),
        [shownMatrix, n, labels, conn.differenceMode, compactMatrix]
    );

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
            <Stack sx={{ minWidth: 0, maxWidth: heatmap.maxWidth }}>
                <Typography variant="subtitle2" noWrap>
                    {conn.differenceMode
                        ? `${conn.differenceNames?.[1]} − ${conn.differenceNames?.[0]} (median difference)`
                        : `Median ${matrix}`}
                </Typography>
                <DashboardPlot
                    data={heatmap.data}
                    layout={heatmap.layout}
                    height={heatmap.heightFor}
                    filename={conn.differenceMode ? 'connectivity-difference' : `connectivity-${matrix}`}
                />
            </Stack>
        );
    };

    return (
        <DashboardCard title="Connectivity" titleIcon={<HubIcon fontSize="inherit" />}>
            <DashboardCardBody
                helper={`Median connectivity across subjects, or the difference between two groups when split.${stacks.length > 1 ? ' Stacks with different region labels are never mixed.' : ''}`}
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
                                    onChange={(e) => setMatrix(e.target.value)}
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
