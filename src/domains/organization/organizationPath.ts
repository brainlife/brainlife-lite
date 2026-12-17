import type { OrganizationKind } from './organizationQueries';

/** One level of the trail warehouse sends, top first: the center, then the lab. */
export interface IOrganizationPathLevel {
    id: string;
    name: string;
    kind: OrganizationKind;
    /** whether the viewer can open this level's page */
    can_open: boolean;
}

export type LevelKind = OrganizationKind | 'project';

export const LEVEL_WORD: Record<LevelKind, string> = { center: 'Imaging center', lab: 'Lab', project: 'Project' };

export interface TrailItem {
    name: string;
    kind?: LevelKind;
    /** absent for the current page and for levels the viewer cannot open */
    path?: string;
}

/**
 * Organizations › center › lab › project › tail. The Organizations list leads only when the viewer can open a
 * level; the last item is the current page and has no link.
 */
export function trailItems(
    path: IOrganizationPathLevel[],
    extra: { project?: { id: string; name: string }; tail?: TrailItem[] } = {}
): TrailItem[] {
    const items: TrailItem[] = [];
    if (path.some((level) => level.can_open)) items.push({ name: 'Organizations', path: '/organizations' });
    for (const level of path) {
        items.push({
            name: level.name,
            kind: level.kind,
            path: level.can_open ? `/organizations/${level.id}` : undefined,
        });
    }
    if (extra.project) items.push({ name: extra.project.name, kind: 'project', path: `/projects/${extra.project.id}` });
    items.push(...(extra.tail ?? []));
    const last = items[items.length - 1];
    if (last) items[items.length - 1] = { ...last, path: undefined };
    return items;
}

const plural = (n: number, word: string) => `${n.toLocaleString()} ${word}${n === 1 ? '' : 's'}`;

/** "Center-wide view · 2 labs · 18 projects" or "Lab-wide view · 15 projects"; counts that are unknown are left out. */
export function scopeText(kind: OrganizationKind, counts: { labs?: number; projects?: number }): string {
    const parts = [kind === 'center' ? 'Center-wide view' : 'Lab-wide view'];
    if (kind === 'center' && counts.labs !== undefined) parts.push(plural(counts.labs, 'lab'));
    if (counts.projects !== undefined) parts.push(plural(counts.projects, 'project'));
    return parts.join(' · ');
}
