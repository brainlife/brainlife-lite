import { useAuth } from '@/app/AuthContext';
import { projectQueries } from '@/domains/project/projectQueries';
import useGetParticipantsByProjectId, {
    type IParticipantRow,
    type IParticipants,
} from '@/domains/project/useGetParticipantsByProjectId';
import useProjectPrivileges from '@/domains/project/useProjectPrivileges';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import { ALL_GROUP, GROUP_COLORS, ID_COLUMNS } from '../components/ProjectDashboard.consts';
import {
    type ColoredGroup,
    type DashboardPanel,
    derivePanel,
    groupSubjects,
    isCategoricalColumn,
    rowSubjects,
    splitLike,
} from '../components/ProjectDashboard.helpers';

/** Without a group-by column the card plots this many numeric and this many categorical columns. */
export const MAX_PER_KIND = 2;

/** The participants.tsv columns that describe subjects, in sidecar order (or the first row's). */
export function participantColumns(participants: IParticipants | undefined): string[] {
    const rows = participants?.subjects ?? [];
    const sidecar = Object.keys(participants?.columns ?? {});
    return (sidecar.length ? sidecar : Object.keys(rows[0] ?? {})).filter((column) => !ID_COLUMNS.has(column));
}

/** The first MAX_PER_KIND numeric and MAX_PER_KIND categorical columns, in column order. */
export function keyColumns(columns: string[], categorical: Set<string>): string[] {
    const numeric = columns.filter((column) => !categorical.has(column)).slice(0, MAX_PER_KIND);
    const levels = columns.filter((column) => categorical.has(column)).slice(0, MAX_PER_KIND);
    return columns.filter((column) => numeric.includes(column) || levels.includes(column));
}

export function deriveParticipantsPanels(
    participants: IParticipants | undefined,
    groupBy: string | null
): { columns: string[]; categorical: Set<string>; groups: ColoredGroup[]; panels: DashboardPanel[] } {
    const rows: IParticipantRow[] = participants?.subjects ?? [];
    const subjects = rowSubjects(rows);
    const columns = participantColumns(participants);
    const levelsOf = (column: string) => participants?.columns?.[column]?.Levels;
    const categorical = new Set(columns.filter((column) => isCategoricalColumn(rows, column, !!levelsOf(column))));
    const groups =
        groupBy && categorical.has(groupBy)
            ? groupSubjects(subjects, rows, groupBy).map((group) => ({
                  ...group,
                  label: String(levelsOf(groupBy)?.[group.label] ?? group.label),
              }))
            : [{ label: ALL_GROUP, color: GROUP_COLORS[0], subjects }];
    const panels = keyColumns(columns, categorical).map((column) =>
        derivePanel(
            subjects,
            rows,
            column,
            { categorical: categorical.has(column), levelNames: levelsOf(column) },
            groups
        )
    );
    return { columns, categorical, groups, panels };
}

/**
 * The Participants card: who may see participants.tsv, its columns, the group-by column and the plots.
 * The warehouse serves participants.tsv to the project's admins and members, and to everyone when the project
 * publishes participant info; its other tables (phenotypes) only to admins and members.
 */
export function useParticipantsCard(projectId: string) {
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const { auth } = useAuth();
    const { isAdmin, isMember } = useProjectPrivileges(projectId, auth.payload.sub?.toString());
    const canReadTables = isAdmin || isMember;
    const canReadParticipants = canReadTables || !!project?.publishParticipantsInfo;
    const participantsQuery = useGetParticipantsByProjectId(projectId, canReadParticipants);
    const participants = participantsQuery.data;

    const [pickedGroupBy, setGroupBy] = useState<string | null>(null);
    const { columns, categorical, groups, panels } = useMemo(
        () => deriveParticipantsPanels(participants, pickedGroupBy),
        [participants, pickedGroupBy]
    );
    const groupByOptions = useMemo(() => columns.filter((column) => categorical.has(column)), [columns, categorical]);
    const groupBy = pickedGroupBy && groupByOptions.includes(pickedGroupBy) ? pickedGroupBy : null;

    // a phenotype table's subjects, split like the participants so each group keeps its colour
    const splitFor = useCallback(
        (subjects: string[]): ColoredGroup[] =>
            groupBy ? splitLike(subjects, groups) : [{ label: ALL_GROUP, color: GROUP_COLORS[0], subjects }],
        [groupBy, groups]
    );

    return {
        canReadParticipants,
        canReadTables,
        isLoading: participantsQuery.isLoading,
        isError: participantsQuery.isError,
        subjectCount: participants?.subjects?.length ?? 0,
        groupByOptions,
        groupBy,
        setGroupBy,
        groups: groupBy ? groups : [],
        panels,
        splitFor,
    };
}
