import { useMemo } from 'react';
import { MISSING_GROUP } from '../ProjectDashboard.consts';
import { groupSubjects } from '../ProjectDashboard.helpers';
import { groupColor } from './useTractProfiles';
import type { DashboardControls } from './useDashboardControls';

export type ParticipantsControls = Pick<
    DashboardControls,
    'participants' | 'columns' | 'splitColumn' | 'visibleSubjects' | 'groupsFor' | 'isCategorical'
>;

export const MAX_PER_KIND = 2;

export interface NumericPanel {
    kind: 'numeric';
    column: string;
    color: string;
    values: number[];
    missing: number;
}

export interface CategoricalPanel {
    kind: 'categorical';
    column: string;
    levels: { label: string; count: number; color: string }[];
    missing: number;
}

export type ParticipantsPanel = NumericPanel | CategoricalPanel;

function panelFor(
    column: string,
    subjects: string[],
    controls: ParticipantsControls,
    grouped: ReturnType<ParticipantsControls['groupsFor']> | null
): ParticipantsPanel {
    const grouping =
        grouped ??
        groupSubjects(subjects, controls.participants, column, { categorical: controls.isCategorical(column) });
    if (grouping.kind === 'numeric') {
        const values = [...(grouping.numeric?.values() ?? [])];
        return {
            kind: 'numeric',
            column,
            color: groupColor('all', 0),
            values,
            missing: subjects.length - values.length,
        };
    }
    const valued = grouping.groups.filter((group) => group.label !== MISSING_GROUP);
    return {
        kind: 'categorical',
        column,
        levels: valued.map((group, index) => ({
            label: group.label,
            count: group.subjects.length,
            color: groupColor(group.label, index),
        })),
        missing: subjects.length - valued.reduce((sum, group) => sum + group.subjects.length, 0),
    };
}

export function deriveParticipantsPanels(subjects: string[], controls: ParticipantsControls): ParticipantsPanel[] {
    const visible = controls.visibleSubjects(subjects);
    if (!controls.participants) return [];
    if (controls.splitColumn) return [panelFor(controls.splitColumn, visible, controls, controls.groupsFor(visible))];
    const numeric: ParticipantsPanel[] = [];
    const categorical: ParticipantsPanel[] = [];
    for (const column of controls.columns) {
        if (numeric.length >= MAX_PER_KIND && categorical.length >= MAX_PER_KIND) break;
        const panel = panelFor(column, visible, controls, null);
        const bucket = panel.kind === 'numeric' ? numeric : categorical;
        if (bucket.length < MAX_PER_KIND) bucket.push(panel);
    }
    const order = new Map(controls.columns.map((c, i) => [c, i]));
    return [...numeric, ...categorical].sort((a, b) => (order.get(a.column) ?? 0) - (order.get(b.column) ?? 0));
}

export function useParticipantsCard(subjects: string[], controls: ParticipantsControls) {
    const { participants, columns, splitColumn, visibleSubjects, groupsFor, isCategorical } = controls;
    return useMemo(
        () =>
            deriveParticipantsPanels(subjects, {
                participants,
                columns,
                splitColumn,
                visibleSubjects,
                groupsFor,
                isCategorical,
            }),
        [subjects, participants, columns, splitColumn, visibleSubjects, groupsFor, isCategorical]
    );
}
