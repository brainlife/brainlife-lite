import DashboardCard from '@/features/Hub/components/Card';
import type { IDashboardSummary } from '@/hooks/dashboardQueries';
import TimelineIcon from '@mui/icons-material/Timeline';
import {
    Alert,
    Autocomplete,
    Box,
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
import type { Layout, PlotMouseEvent } from 'plotly.js';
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
import DashboardCardBody from './DashboardCardBody';
import DashboardPlot from './DashboardPlot';
import RunsNote from './RunsNote';
import CardTagControl from './CardTagControl';
import { useCardTags } from '../hooks/useCardTags';
import { profileTraces, tractMeanTraces } from './TractProfilePlots';

type View = 'profile' | 'all' | 'multi';
const MAX_MULTI = 6;
const MULTI_HEIGHT = 230;
const PROFILE_ASPECT = 0.38;
const PROFILE_RANGE: [number, number] = [260, 420];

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

    const comboItem = combos.find((c) => c.key === comboChoice) ?? combos[0];
    const combo = comboItem?.key ?? '';
    const cardTags = useCardTags(controls, 'tractmeasures', comboItem);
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

    const single = useTractProfiles(projectId, combo, tract, measure, cardTags.cardControls, view === 'profile');
    const means = useTractMeans(
        projectId,
        combo,
        measure,
        cardTags.cardControls,
        view === 'all' || (view === 'profile' && single.singleValue)
    );
    const set = useTractProfileSet(projectId, combo, view === 'multi' ? multi : [], measure, cardTags.cardControls);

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
            multipleRuns: single.multipleRuns,
        };
        return {
            data: profileTraces(profile, { highlighted, highlightColor }),
            layout: {
                xaxis: { title: { text: 'Node' } },
                yaxis: { title: { text: measure } },
            } as Partial<Layout>,
        };
    }, [
        single.traces,
        single.nodes,
        single.singleValue,
        single.kind,
        single.multipleRuns,
        highlighted,
        highlightColor,
        measure,
    ]);

    const meanPlot = useMemo(
        () => (means.means ? tractMeanTraces(means.means, { highlighted, highlightColor, tract }) : null),
        [means.means, highlighted, highlightColor, tract]
    );

    const multiPlots = useMemo(() => {
        const all = set.items.flatMap((i) => i.profile?.traces ?? []);
        const values = all.flatMap((t) => [
            ...t.bands.flatMap((b) => [b.lo2, b.hi2]),
            ...(t.subjects?.flatMap((s) => s.values) ?? []),
        ]);
        const finite = values.filter((v): v is number => v !== null);
        const range = finite.length ? [Math.min(...finite), Math.max(...finite)] : undefined;
        return set.items.map(({ tract: name, profile }) => ({
            tract: name,
            data: profile
                ? profileTraces(profile, { highlighted, highlightColor, showLegend: false, showColorbar: true })
                : [],
            layout: {
                showlegend: false,
                margin: { t: 8 },
                xaxis: { title: { text: 'Node', standoff: 4 } },
                yaxis: { range, autorange: !range, title: { text: measure, standoff: 4 } },
            } as Partial<Layout>,
        }));
    }, [set.items, highlighted, highlightColor, measure]);
    const multiLegend = useMemo(
        () =>
            (set.items.find((i) => i.profile)?.profile?.traces ?? []).map((t) => ({
                group: t.group,
                color: t.color,
                n: Math.max(0, ...t.bands.map((b) => b.n)),
            })),
        [set.items]
    );

    const showStrip = view === 'all' || (view === 'profile' && single.singleValue);
    const loading =
        view === 'all'
            ? means.loading
            : view === 'multi'
              ? set.loading
              : single.loading || (showStrip && means.loading);
    const failed =
        view === 'all' ? means.error : view === 'multi' ? set.error : single.error || (showStrip && means.error);
    const multipleRuns = showStrip
        ? means.means?.multipleRuns ?? 0
        : view === 'multi'
          ? Math.max(0, ...set.items.map((i) => i.profile?.multipleRuns ?? 0))
          : single.multipleRuns;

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
                        aspect={PROFILE_ASPECT}
                        heightRange={PROFILE_RANGE}
                        filename="tract-means"
                    />
                </>
            );
        if (view === 'multi')
            return (
                <>
                    <Stack direction="row" spacing={2} useFlexGap sx={{ flexWrap: 'wrap', mb: 0.5 }}>
                        {multiLegend.map((g) => (
                            <Stack key={g.group} direction="row" spacing={0.5} alignItems="center">
                                <Box sx={{ width: 14, height: 3, bgcolor: g.color }} />
                                <Typography variant="caption">
                                    {g.group} (n={g.n})
                                </Typography>
                            </Stack>
                        ))}
                    </Stack>
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                            gap: 1,
                            flex: '1 1 auto',
                        }}
                    >
                        {multiPlots.map((panel) => (
                            <Stack key={panel.tract} sx={{ minWidth: 0 }}>
                                <Typography variant="subtitle2" align="center" noWrap>
                                    {panel.tract}
                                </Typography>
                                <DashboardPlot
                                    data={panel.data}
                                    layout={panel.layout}
                                    onClick={handlePointClick}
                                    height={MULTI_HEIGHT}
                                    filename={`tract-profile-${panel.tract}`}
                                />
                            </Stack>
                        ))}
                    </Box>
                </>
            );
        return (
            <DashboardPlot
                data={profilePlot.data}
                layout={profilePlot.layout}
                onClick={handlePointClick}
                aspect={PROFILE_ASPECT}
                heightRange={PROFILE_RANGE}
                filename={`tract-profile-${tract}`}
            />
        );
    };

    return (
        <DashboardCard title="Tract profiles" titleIcon={<TimelineIcon fontSize="inherit" />}>
            <DashboardCardBody
                helper="Each tract across subjects. Click a line or point to highlight a subject."
                controls={(side) => (
                    <>
                        <CardTagControl tags={cardTags} controls={controls} />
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
                                renderInput={(params) => (
                                    <TextField {...params} label={`Tracts (up to ${MAX_MULTI})`} />
                                )}
                                sx={{ minWidth: 220, flex: side ? undefined : 1 }}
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
                            orientation={side ? 'vertical' : 'horizontal'}
                            value={view}
                            onChange={(_e, next: View | null) => next && setView(next)}
                        >
                            <ToggleButton value="profile">Profile</ToggleButton>
                            <ToggleButton value="all">All tracts</ToggleButton>
                            <ToggleButton value="multi">Small multiples</ToggleButton>
                        </ToggleButtonGroup>
                    </>
                )}
            >
                {body()}
                <RunsNote count={multipleRuns} />
            </DashboardCardBody>
        </DashboardCard>
    );
}
