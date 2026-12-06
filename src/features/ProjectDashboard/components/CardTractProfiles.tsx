import DashboardCard from '@/features/Hub/components/Card';
import type { IDashboardSummary } from '@/hooks/dashboardQueries';
import TimelineIcon from '@mui/icons-material/Timeline';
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
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from '@mui/material';
import type { Data, Layout, PlotMouseEvent } from 'plotly.js';
import { useCallback, useMemo, useState } from 'react';
import useSchemeTheme from '../hooks/useSchemeTheme';
import type { DashboardControls } from '../hooks/useDashboardControls';
import {
    useTractIndex,
    useTractMeans,
    useTractProfileSet,
    useTractProfiles,
    type TractProfile,
} from '../hooks/useTractProfiles';
import DashboardPlot from './DashboardPlot';
import { profileTraces, tractMeanTraces } from './TractProfilePlots';

type View = 'profile' | 'all' | 'multi';
const MAX_MULTI = 6;
const MULTI_COLUMNS = 2;

export default function CardTractProfiles({
    projectId,
    summary,
    controls,
}: {
    projectId: string;
    summary: IDashboardSummary;
    controls: DashboardControls;
}) {
    const theme = useSchemeTheme();
    const combos = useMemo(() => summary.combos.tractmeasures ?? [], [summary.combos.tractmeasures]);
    const [comboChoice, setCombo] = useState<string | null>(null);
    const [tractChoice, setTract] = useState<string | null>(null);
    const [measureChoice, setMeasure] = useState<string | null>(null);
    const [view, setView] = useState<View>('profile');
    const [multiChoice, setMulti] = useState<string[] | null>(null);

    const combo = combos.find((c) => c.key === comboChoice)?.key ?? combos[0]?.key ?? '';
    const index = useTractIndex(projectId, combo).data;
    const tracts = useMemo(() => index?.tracts ?? [], [index]);
    const measures = index?.measures ?? [];
    const tract = tractChoice && tracts.includes(tractChoice) ? tractChoice : tracts[0] ?? '';
    const measure =
        measureChoice && measures.includes(measureChoice)
            ? measureChoice
            : measures.includes('fa')
              ? 'fa'
              : measures[0] ?? '';
    const multi = useMemo(
        () => (multiChoice ?? tracts.slice(0, 3)).filter((t) => tracts.includes(t)).slice(0, MAX_MULTI),
        [multiChoice, tracts]
    );

    const single = useTractProfiles(projectId, combo, tract, measure, controls, view === 'profile');
    const means = useTractMeans(
        projectId,
        combo,
        measure,
        controls,
        view === 'all' || (view === 'profile' && single.singleValue)
    );
    const set = useTractProfileSet(projectId, combo, view === 'multi' ? multi : [], measure, controls);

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

    const profilePlot = useMemo(() => {
        const profile: TractProfile = {
            traces: single.traces,
            nodes: single.nodes,
            singleValue: single.singleValue,
            kind: single.kind,
        };
        return {
            data: profileTraces(profile, { highlighted, highlightColor }),
            layout: {
                xaxis: { title: { text: 'Node' } },
                yaxis: { title: { text: measure } },
                legend: { orientation: 'h', y: 1.1 },
            } as Partial<Layout>,
        };
    }, [single.traces, single.nodes, single.singleValue, single.kind, highlighted, highlightColor, measure]);

    const meanPlot = useMemo(
        () => (means.means ? tractMeanTraces(means.means, { highlighted, highlightColor, tract }) : null),
        [means.means, highlighted, highlightColor, tract]
    );

    const multiPlot = useMemo(() => {
        const rows = Math.ceil(multi.length / MULTI_COLUMNS);
        const all = set.items.flatMap((i) => i.profile?.traces ?? []);
        const lows = all.flatMap((t) => [
            ...t.bands.map((b) => b.lo2),
            ...(t.subjects?.flatMap((s) => s.values) ?? []),
        ]);
        const highs = all.flatMap((t) => [
            ...t.bands.map((b) => b.hi2),
            ...(t.subjects?.flatMap((s) => s.values) ?? []),
        ]);
        const finite = (xs: (number | null)[]) => xs.filter((v): v is number => v !== null);
        const range = finite(lows).length ? [Math.min(...finite(lows)), Math.max(...finite(highs))] : undefined;
        const data: Data[] = [];
        const layout: Partial<Layout> & Record<string, unknown> = {
            grid: { rows, columns: Math.min(multi.length, MULTI_COLUMNS), pattern: 'independent' },
            legend: { orientation: 'h', yref: 'container', y: 1, yanchor: 'top' },
            margin: { l: 60, r: 10, t: 70, b: 50 },
            annotations: [],
        };
        set.items.forEach(({ tract: name, profile }, i) => {
            const n = i + 1;
            layout[`xaxis${n === 1 ? '' : n}`] = { title: { text: 'Node' } };
            layout[`yaxis${n === 1 ? '' : n}`] = { range, autorange: !range };
            layout.annotations?.push({
                text: name,
                showarrow: false,
                xref: `x${n === 1 ? '' : n} domain` as never,
                yref: `y${n === 1 ? '' : n} domain` as never,
                x: 0.5,
                y: 1.08,
            });
            if (profile)
                data.push(
                    ...profileTraces(profile, {
                        highlighted,
                        highlightColor,
                        axis: n === 1 ? '' : String(n),
                        showLegend: i === 0,
                        showColorbar: i === 0,
                    })
                );
        });
        return { data, layout, height: 120 + 230 * Math.max(1, rows) };
    }, [set.items, multi.length, highlighted, highlightColor]);

    const loading = view === 'all' ? means.loading : view === 'multi' ? set.loading : single.loading;
    const failed = view === 'all' ? means.error : view === 'multi' ? set.error : single.error;
    const showStrip = view === 'all' || (view === 'profile' && single.singleValue);

    const body = () => {
        if (failed) return <Alert severity="warning">Could not load tract profiles.</Alert>;
        if (loading) return <Skeleton variant="rectangular" height={320} />;
        if (showStrip && meanPlot)
            return (
                <>
                    {view === 'profile' && (
                        <Alert severity="info" sx={{ mb: 1 }}>
                            This tract has one value per subject
                        </Alert>
                    )}
                    <DashboardPlot
                        data={meanPlot.data}
                        layout={meanPlot.layout}
                        onClick={handlePointClick}
                        height={380}
                        filename="tract-means"
                    />
                </>
            );
        if (view === 'multi')
            return (
                <DashboardPlot
                    data={multiPlot.data}
                    layout={multiPlot.layout}
                    onClick={handlePointClick}
                    height={multiPlot.height}
                    filename="tract-profiles-multiples"
                />
            );
        return (
            <DashboardPlot
                data={profilePlot.data}
                layout={profilePlot.layout}
                onClick={handlePointClick}
                height={380}
                filename={`tract-profile-${tract}`}
            />
        );
    };

    return (
        <DashboardCard title="Tract profiles" titleIcon={<TimelineIcon fontSize="inherit" />}>
            <Typography variant="body2" color="text.secondary" sx={{ my: 1 }}>
                Each tract across subjects. Click a line or point to highlight a subject.
            </Typography>
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', mb: 1 }}>
                {combos.length > 1 && (
                    <FormControl size="small" sx={{ minWidth: 160 }}>
                        <InputLabel id="tract-combo">App</InputLabel>
                        <Select
                            labelId="tract-combo"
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
                {view === 'multi' ? (
                    <Autocomplete
                        multiple
                        size="small"
                        limitTags={MAX_MULTI}
                        options={tracts}
                        value={multi}
                        getOptionDisabled={(o) => multi.length >= MAX_MULTI && !multi.includes(o)}
                        onChange={(_e, value) => setMulti(value.slice(0, MAX_MULTI))}
                        renderInput={(params) => <TextField {...params} label={`Tracts (up to ${MAX_MULTI})`} />}
                        sx={{ minWidth: 260, flex: 1 }}
                    />
                ) : (
                    <Autocomplete
                        size="small"
                        disableClearable
                        options={tracts}
                        value={tract}
                        onChange={(_e, value) => setTract(value)}
                        renderInput={(params) => <TextField {...params} label="Tract" />}
                        sx={{ minWidth: 220 }}
                    />
                )}
                <FormControl size="small" sx={{ minWidth: 100 }}>
                    <InputLabel id="tract-measure">Measure</InputLabel>
                    <Select
                        labelId="tract-measure"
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
                    <ToggleButton value="profile">Profile</ToggleButton>
                    <ToggleButton value="all">All tracts</ToggleButton>
                    <ToggleButton value="multi">Small multiples</ToggleButton>
                </ToggleButtonGroup>
            </Stack>
            {body()}
        </DashboardCard>
    );
}
