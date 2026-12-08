import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { dashboardQueries, saveDashboardSettings, type DashboardCard } from '@/hooks/dashboardQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { retryUnlessRefused } from '@/hooks/tableQueries';
import useGetParticipantsByProjectId, { type IParticipantRow } from '@/hooks/useGetParticipantsByProjectId';
import useProjectPrivileges from '@/hooks/useProjectPrivileges';
import {
    applyFilters,
    formatTagFilter,
    groupSubjects,
    NO_TAG_FILTER,
    parseTagFilter,
    type ParticipantFilter,
    type TagFilter,
} from '../ProjectDashboard.helpers';

const ID_COLUMNS = new Set(['subject', 'participant_id']);
const MAX_INTEGER_LEVELS = 8;

function parseFilters(raw: string | null): ParticipantFilter[] {
    if (!raw) return [];
    try {
        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed.filter((f): f is ParticipantFilter => !!f && typeof f.column === 'string' && !!f.op);
    } catch {
        return [];
    }
}

function isMissingCell(v: unknown): boolean {
    return v === null || v === undefined || ['', 'n/a', 'nan'].includes(String(v).trim().toLowerCase());
}

export function isFewIntegers(rows: IParticipantRow[], column: string): boolean {
    const values = rows.map((r) => r[column]).filter((v) => !isMissingCell(v));
    if (values.length === 0) return false;
    const distinct = new Set<string>();
    for (const v of values) {
        if (typeof v === 'boolean' || !Number.isInteger(Number(v))) return false;
        distinct.add(String(Number(v)));
    }
    return distinct.size <= MAX_INTEGER_LEVELS;
}

const sameFilter = (a: TagFilter, b: TagFilter) => formatTagFilter(a) === formatTagFilter(b);

export function useDashboardControls(projectId: string) {
    const queryClient = useQueryClient();
    const [params, setParams] = useSearchParams();
    const summary = useQuery(dashboardQueries.summary(projectId)).data ?? null;
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const { isAdmin, isMember } = useProjectPrivileges(projectId);
    // Only ask when the viewer may read the table: a refused request would otherwise be retried, and
    // ProjectPage shares this query key.
    const canReadParticipants = isAdmin || isMember || !!project?.publishParticipantsInfo;
    const participantsQuery = useGetParticipantsByProjectId(projectId, canReadParticipants, retryUnlessRefused);
    const data = participantsQuery.isError ? undefined : participantsQuery.data;
    const participants = data?.subjects ?? null;
    const participantsAvailable = participants !== null;

    const rawSplit = params.get('split');
    const rawSession = params.get('ses');
    const highlightedSubject = params.get('hl');
    const rawFilters = params.get('f');
    const filters = useMemo(() => parseFilters(rawFilters), [rawFilters]);

    // user tags, per card (each card shows one App's runs): the URL's selection for that card, else the project's
    // saved default limited to the tags that card's runs carry
    const settings = useQuery(dashboardQueries.settings(projectId)).data ?? null;
    const savedTagFilter = useMemo<TagFilter>(() => settings?.tags ?? NO_TAG_FILTER, [settings]);
    const defaultFor = useCallback(
        (tags: string[]): TagFilter => ({
            require: savedTagFilter.require.filter((t) => tags.includes(t)),
            exclude: savedTagFilter.exclude.filter((t) => tags.includes(t)),
        }),
        [savedTagFilter]
    );
    /** The card's selection as "final,-test" ("~": none), so callers can memoise on a string. */
    const tagFilterKeyFor = useCallback(
        (card: DashboardCard, tags: string[]) =>
            formatTagFilter(parseTagFilter(params.get(`tags.${card}`)) ?? defaultFor(tags)),
        [params, defaultFor]
    );

    const columns = useMemo(() => {
        if (!participants) return [];
        const names = data?.columns && Object.keys(data.columns).length ? Object.keys(data.columns) : null;
        return (names ?? Object.keys(participants[0] ?? {})).filter((c) => !ID_COLUMNS.has(c));
    }, [data, participants]);

    // URL state that no longer matches the data is treated as the default
    const splitColumn = rawSplit && columns.includes(rawSplit) ? rawSplit : null;
    const session =
        rawSession === 'all' || (rawSession && summary?.sessions.includes(rawSession)) ? rawSession : 'first';

    const setParam = useCallback(
        (key: string, value: string | null) =>
            setParams(
                (prev) => {
                    const next = new URLSearchParams(prev);
                    if (value === null || value === '') next.delete(key);
                    else next.set(key, value);
                    return next;
                },
                { replace: true }
            ),
        [setParams]
    );

    const setSplitColumn = useCallback((c: string | null) => setParam('split', c), [setParam]);
    const setFilters = useCallback(
        (f: ParticipantFilter[]) => setParam('f', f.length ? JSON.stringify(f) : null),
        [setParam]
    );
    const setSession = useCallback((s: string) => setParam('ses', s === 'first' ? null : s), [setParam]);
    const setHighlightedSubject = useCallback((s: string | null) => setParam('hl', s), [setParam]);
    // matching the card's default drops the parameter, so the page follows later changes to the default
    const setTagFilterFor = useCallback(
        (card: DashboardCard, tags: string[], f: TagFilter) =>
            setParam(`tags.${card}`, sameFilter(f, defaultFor(tags)) ? null : formatTagFilter(f)),
        [setParam, defaultFor]
    );
    const saveDefault = useMutation({
        mutationFn: (f: TagFilter) => saveDashboardSettings(projectId, { tags: f }),
        onSuccess: (saved) => queryClient.setQueryData(dashboardQueries.settings(projectId).queryKey, saved),
    });
    const { mutate: saveMutate } = saveDefault;
    const saveTagFilterAsDefault = useCallback((f: TagFilter) => saveMutate(f), [saveMutate]);

    const visibleSubjects = useCallback(
        (all: string[]) => applyFilters(all, participants, filters),
        [participants, filters]
    );

    /** Levels metadata or at most 8 distinct integers: a column to treat as categories, not numbers. */
    const isCategorical = useCallback(
        (column: string) =>
            !!data?.columns?.[column]?.Levels || (!!participants && isFewIntegers(participants, column)),
        [data, participants]
    );

    const groupsFor = useCallback(
        (subjects: string[]) => {
            const column = participantsAvailable ? splitColumn : null;
            return groupSubjects(subjects, participants, column, { categorical: !!column && isCategorical(column) });
        },
        [isCategorical, participants, participantsAvailable, splitColumn]
    );

    return {
        participants,
        participantsAvailable,
        columns,
        splitColumn,
        setSplitColumn,
        filters,
        setFilters,
        session,
        setSession,
        sessions: summary?.sessions ?? [],
        hasSessions: !!summary?.hasSessions,
        highlightedSubject,
        setHighlightedSubject,
        visibleSubjects,
        groupsFor,
        isCategorical,
        /** no tag filter: each card replaces it with its own selection (see useCardTags) */
        tagFilter: NO_TAG_FILTER,
        tagFilterKeyFor,
        savedTagFilter,
        setTagFilterFor,
        defaultTagFilterFor: defaultFor,
        /** project admins may save a card's selection as everyone's default */
        canSaveTagFilter: isAdmin,
        saveTagFilterAsDefault,
        savingTagFilter: saveDefault.isPending,
        saveTagFilterError: saveDefault.isError,
    };
}

export type DashboardControls = ReturnType<typeof useDashboardControls>;
export default useDashboardControls;
