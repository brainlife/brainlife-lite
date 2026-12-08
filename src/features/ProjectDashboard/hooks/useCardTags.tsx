import { useCallback, useMemo } from 'react';
import type { DashboardCard, IDashboardCombo } from '@/hooks/dashboardQueries';
import { formatTagFilter, parseTagFilter, type TagFilter } from '../ProjectDashboard.helpers';
import type { DashboardControls } from './useDashboardControls';

export interface CardTag {
    tag: string;
    /** subjects with a run carrying it */
    subjects: number;
}

/**
 * One card's user-tag selection: the tags its App's runs carry, the selection (from the URL, else the project's
 * saved default limited to those tags), and the controls with that selection for the card's data hooks.
 */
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
        /** the selection differs from what the card opens on */
        changed: key !== formatTagFilter(cardDefault),
        defaultFilter: cardDefault,
        /** an admin's selection that is not already the project default */
        canSave: controls.canSaveTagFilter && key !== formatTagFilter(savedTagFilter),
    };
}

export type CardTags = ReturnType<typeof useCardTags>;
