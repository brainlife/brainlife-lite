import { useQueries } from '@tanstack/react-query';
import { useMemo } from 'react';
import { dashboardQueries, type IConmatEdge, type IConmatMedian } from '@/hooks/dashboardQueries';
import { MISSING_GROUP, OTHER_GROUP } from '../ProjectDashboard.consts';
import {
    countMany,
    isTagFilterEmpty,
    NO_TAG_FILTER,
    pickRuns,
    pickSession,
    subjectSessionKey,
    type Grouping,
} from '../ProjectDashboard.helpers';
import { groupColor, type TractControls } from './useTractProfiles';

export type ConnectivityControls = Omit<TractControls, 'highlightedSubject'>;
export interface EdgeCell {
    i: number;
    j: number;
}

export const MAX_MEDIAN_SUBJECTS = 2000;

/** File-safe matrix name for URLs: `/` becomes `__` (the server accepts both, proxies may decode `%2F`). */
export function matrixSegment(name: string): string {
    return name.replace(/\//g, '__');
}

export interface EdgePoint {
    subject: string;
    value: number;
    group: string;
    x?: number;
}

export interface EdgeGroup {
    group: string;
    color: string;
}

export interface EdgeResult {
    kind: Grouping['kind'];
    groups: EdgeGroup[];
    points: EdgePoint[];
}

const emptyEdge: EdgeResult = { kind: 'none', groups: [], points: [] };

const toNumber = (v: number | null | undefined): number => (typeof v === 'number' && Number.isFinite(v) ? v : NaN);

export function medianValues(res: IConmatMedian): number[] {
    return res.median.map(toNumber);
}

export function differenceMatrix(a: ArrayLike<number>, b: ArrayLike<number>): number[] {
    return Array.from({ length: Math.min(a.length, b.length) }, (_, k) => b[k] - a[k]);
}

export function nodeStrength(matrix: ArrayLike<number>, n: number): number[] {
    return Array.from({ length: n }, (_, i) => {
        let sum = 0;
        for (let j = 0; j < n; j++) {
            const v = matrix[i * n + j];
            if (Number.isFinite(v)) sum += v;
        }
        return sum;
    });
}

export function strongestEdge(matrix: ArrayLike<number>, n: number): EdgeCell | null {
    let best: EdgeCell | null = null;
    let bestValue = -Infinity;
    for (let i = 0; i < n; i++)
        for (let j = i + 1; j < n; j++) {
            const v = Math.abs(matrix[i * n + j]);
            if (Number.isFinite(v) && v > bestValue) {
                bestValue = v;
                best = { i, j };
            }
        }
    return best;
}

interface MetaSubject {
    subject: string;
    session: string | null;
    dataset_id?: string;
    tags?: string[];
    date?: string;
}

type RequestKeyMode = 'subjects' | 'datasets';

const requestKeyMode = (rows: MetaSubject[]): RequestKeyMode =>
    rows.some((r) => !r.dataset_id) ? 'subjects' : 'datasets';

const runKey = (r: MetaSubject, by: RequestKeyMode) =>
    by === 'datasets' && r.dataset_id ? r.dataset_id : subjectSessionKey(r.subject, r.session);

export function connectivityGroups(subjects: MetaSubject[], controls: ConnectivityControls) {
    const runs = pickRuns(subjects, controls.tagFilter);
    const picked = pickSession(runs.rows, controls.session);
    const visible = new Set(controls.visibleSubjects([...new Set(picked.map((r) => r.subject))]));
    const rows = picked.filter((r) => visible.has(r.subject));
    const grouping = controls.groupsFor([...new Set(rows.map((r) => r.subject))]);
    const by = requestKeyMode(subjects);
    const keys = grouping.groups.map((g) => {
        const members = new Set(g.subjects);
        return rows.filter((r) => members.has(r.subject)).map((r) => runKey(r, by));
    });
    return { rows, grouping, keys, multipleRuns: countMany(rows, runs.many) };
}

export function deriveEdge(res: IConmatEdge, controls: ConnectivityControls): EdgeResult {
    const { rows, grouping } = connectivityGroups(res.subjects, controls);
    const by = requestKeyMode(res.subjects);
    const valueOf = new Map(res.subjects.map((r) => [runKey(r, by), r.value]));
    const groupOf = new Map(grouping.groups.flatMap((g, i) => g.subjects.map((s) => [s, i] as const)));
    const points = rows.flatMap((r): EdgePoint[] => {
        const value = valueOf.get(runKey(r, by));
        const gi = groupOf.get(r.subject);
        if (typeof value !== 'number' || !Number.isFinite(value) || gi === undefined) return [];
        const x = grouping.numeric?.get(r.subject);
        if (grouping.kind === 'numeric' && x === undefined) return [];
        return [{ subject: r.subject, value, group: grouping.groups[gi].label, ...(x !== undefined ? { x } : {}) }];
    });
    const groups = grouping.groups.map((g, i) => ({ group: g.label, color: groupColor(g.label, i) }));
    return { kind: grouping.kind, groups, points };
}

export function useConnectivity(
    projectId: string,
    combo: string,
    labelHash: string,
    matrix: string,
    controls: ConnectivityControls,
    options: { difference: boolean }
) {
    const seg = matrixSegment(matrix);
    const ready = !!combo && !!labelHash && !!matrix;
    const { session, visibleSubjects, groupsFor, tagFilter } = controls;

    const [metaQ] = useQueries({
        queries: [{ ...dashboardQueries.conmatMeta(projectId, combo, labelHash), enabled: !!combo && !!labelHash }],
    });
    const meta = metaQ.data ?? null;
    const subjects = meta?.subjects;

    const split = useMemo(
        () => (subjects ? connectivityGroups(subjects, { session, visibleSubjects, groupsFor, tagFilter }) : null),
        [subjects, session, visibleSubjects, groupsFor, tagFilter]
    );
    const diffIdx = useMemo(() => {
        if (!split || split.grouping.kind !== 'categorical') return null;
        const real = split.grouping.groups
            .map((g, i) => ({ label: g.label, i }))
            .filter((g) => g.label !== MISSING_GROUP && g.label !== OTHER_GROUP);
        return real.length >= 2 ? real.slice(0, 2).map((g) => g.i) : null;
    }, [split]);
    const diffKeys = useMemo(
        () => (split && diffIdx && options.difference ? diffIdx.map((i) => split.keys[i]) : null),
        [split, diffIdx, options.difference]
    );
    const differenceMode = !!diffKeys;
    const differenceNames = useMemo(
        () => (split && diffIdx ? diffIdx.map((i) => split.grouping.groups[i].label) : null),
        [diffIdx, split]
    );
    const newestRuns = useMemo(() => (subjects ? pickRuns(subjects, NO_TAG_FILTER).rows.length : 0), [subjects]);
    const everySubjectVisible =
        !!split && !!subjects && isTagFilterEmpty(tagFilter) && split.rows.length === newestRuns;
    const by = requestKeyMode(subjects ?? []);
    const visibleKeys = useMemo(() => split?.rows.map((r) => runKey(r, by)) ?? [], [split, by]);
    const subsetMode = !differenceMode && !!split && !everySubjectVisible;
    const tooLarge = differenceMode
        ? diffKeys.some((k) => k.length > MAX_MEDIAN_SUBJECTS)
        : subsetMode && visibleKeys.length > MAX_MEDIAN_SUBJECTS;

    const wantMedian = ready && !!meta;
    const [fullQ, subsetQ, aQ, bQ] = useQueries({
        queries: [
            {
                ...dashboardQueries.conmatMedianFull(projectId, combo, labelHash, seg),
                enabled: wantMedian && !differenceMode && everySubjectVisible,
            },
            {
                ...dashboardQueries.conmatMedian(projectId, combo, labelHash, seg, visibleKeys, by),
                enabled: wantMedian && subsetMode && !tooLarge && visibleKeys.length > 0,
            },
            {
                ...dashboardQueries.conmatMedian(projectId, combo, labelHash, seg, diffKeys?.[0] ?? [], by),
                enabled: wantMedian && differenceMode && !tooLarge,
            },
            {
                ...dashboardQueries.conmatMedian(projectId, combo, labelHash, seg, diffKeys?.[1] ?? [], by),
                enabled: wantMedian && differenceMode && !tooLarge,
            },
        ],
    });

    const full = fullQ.data;
    const subsetData = subsetQ.data;
    const median = useMemo(() => {
        if (differenceMode) return null;
        if (subsetMode) return subsetData ? medianValues(subsetData) : null;
        return full ? Array.from(full) : null;
    }, [differenceMode, subsetMode, subsetData, full]);
    const aData = aQ.data;
    const bData = bQ.data;
    const difference = useMemo(
        () => (differenceMode && aData && bData ? differenceMatrix(medianValues(aData), medianValues(bData)) : null),
        [differenceMode, aData, bData]
    );

    const n = Math.round(Math.sqrt((difference ?? median)?.length ?? 0));
    const fetching = (q: { isPending: boolean; fetchStatus: string }) => q.isPending && q.fetchStatus !== 'idle';
    const loading =
        (!!combo && fetching(metaQ)) || (wantMedian && !tooLarge && [fullQ, subsetQ, aQ, bQ].some(fetching));
    const error = metaQ.isError || fullQ.isError || subsetQ.isError || aQ.isError || bQ.isError;

    return {
        labels: meta?.labels ?? [],
        n,
        median,
        difference,
        differenceMode,
        differenceAvailable: !!diffIdx,
        differenceNames,
        tooLarge,
        multipleRuns: split?.multipleRuns ?? 0,
        loading,
        error,
    };
}

export function useConnectivityEdge(
    projectId: string,
    combo: string,
    labelHash: string,
    matrix: string,
    controls: ConnectivityControls,
    cell: EdgeCell | null
) {
    const ready = !!combo && !!labelHash && !!matrix && !!cell;
    const { session, visibleSubjects, groupsFor, tagFilter } = controls;
    const [edgeQ] = useQueries({
        queries: [
            {
                ...dashboardQueries.conmatEdge(
                    projectId,
                    combo,
                    labelHash,
                    matrixSegment(matrix),
                    cell?.i ?? 0,
                    cell?.j ?? 0
                ),
                enabled: ready,
            },
        ],
    });
    const edgeData = edgeQ.data;
    const edge = useMemo(
        () => (edgeData ? deriveEdge(edgeData, { session, visibleSubjects, groupsFor, tagFilter }) : emptyEdge),
        [edgeData, session, visibleSubjects, groupsFor, tagFilter]
    );
    return {
        edge,
        loading: ready && edgeQ.isPending && edgeQ.fetchStatus !== 'idle',
        error: edgeQ.isError,
    };
}
