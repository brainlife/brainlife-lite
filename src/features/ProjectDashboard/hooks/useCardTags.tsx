import { useCallback, useMemo } from 'react';
import type { DashboardCard, IDashboardCombo } from '@/hooks/dashboardQueries';
import { formatTagFilter, parseTagFilter, type TagFilter } from '../ProjectDashboard.helpers';
import type { DashboardControls } from './useDashboardControls';

export interface CardTag {
    tag: string;
    subjects: number;
}

export function useCardTags(controls: DashboardControls, card: DashboardCard, combo: IDashboardCombo | undefined) {
    const tags = useMemo<CardTag[]>(
        () =>
            Object.entries(combo?.user_tags ?? {})
                .map(([tag, subjects]) => ({ tag, subjects }))
                .sort((a, b) => b.subjects - a.subjects || a.tag.localeCompare(b.tag)),
        [combo]
    );
    const names = useMemo(() => tags.map((t) => t.tag), [tags]);
    const { tagFilterKeyFor, setTagFilterFor, defaultTagFilterFor, savedTagFilter } = controls;
    const key = tagFilterKeyFor(card, names);
    const filter = useMemo<TagFilter>(() => parseTagFilter(key) ?? { require: [], exclude: [] }, [key]);
    const cardDefault = defaultTagFilterFor(names);
    const setFilter = useCallback((f: TagFilter) => setTagFilterFor(card, names, f), [setTagFilterFor, card, names]);
    const cardControls = useMemo(() => ({ ...controls, tagFilter: filter }), [controls, filter]);
    return {
        tags,
        filter,
        setFilter,
        cardControls,
        changed: key !== formatTagFilter(cardDefault),
        defaultFilter: cardDefault,
        canSave: controls.canSaveTagFilter && key !== formatTagFilter(savedTagFilter),
    };
}

export type CardTags = ReturnType<typeof useCardTags>;
