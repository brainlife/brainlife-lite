import DashboardCard from '@/features/Hub/components/Card';
import type { IDashboardSummary } from '@/hooks/dashboardQueries';
import TimelineIcon from '@mui/icons-material/Timeline';
import { Alert, Autocomplete, FormControl, InputLabel, MenuItem, Select, Skeleton, TextField } from '@mui/material';
import type { Layout, PlotMouseEvent } from 'plotly.js';
import { useCallback, useMemo, useState } from 'react';
import useSchemeTheme from '../hooks/useSchemeTheme';
import type { DashboardControls } from '../hooks/useDashboardControls';
import { useTractIndex, useTractMeans, useTractProfiles, type TractProfile } from '../hooks/useTractProfiles';
import DashboardCardBody from './DashboardCardBody';
import DashboardPlot from './DashboardPlot';
import RunsNote from './RunsNote';
import CardTagControl from './CardTagControl';
import { useCardTags } from '../hooks/useCardTags';
import { profileTraces, tractMeanTraces } from './TractProfilePlots';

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
    const single = useTractProfiles(projectId, combo, tract, measure, cardTags.cardControls, true);
    const means = useTractMeans(projectId, combo, measure, cardTags.cardControls, single.singleValue);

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

    const showStrip = single.singleValue;
    const loading = single.loading || (showStrip && means.loading);
    const failed = single.error || (showStrip && means.error);
    const multipleRuns = showStrip ? means.means?.multipleRuns ?? 0 : single.multipleRuns;

    const body = () => {
        if (failed) return <Alert severity="warning">Could not load tract profiles.</Alert>;
        if (loading) return <Skeleton variant="rectangular" height={320} />;
        if (showStrip && meanPlot)
            return (
                <>
                    <Alert severity="info" sx={{ mb: 1 }}>
                        This tract has one value per subject
                    </Alert>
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
                helper="One tract across subjects. Click a line or point to highlight a subject."
                controls={() => (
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
                        <Autocomplete
                            size="small"
                            disableClearable
                            options={tracts}
                            value={tract}
                            onChange={(_e, value) => setTract(value)}
                            renderInput={(params) => <TextField {...params} label="Tract" />}
                            sx={{ minWidth: 220 }}
                        />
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
                    </>
                )}
            >
                {body()}
                <RunsNote count={multipleRuns} />
            </DashboardCardBody>
        </DashboardCard>
    );
}
