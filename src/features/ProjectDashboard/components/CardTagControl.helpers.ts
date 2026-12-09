import type { TagFilter } from '../ProjectDashboard.helpers';

export type TagState = 'off' | 'require' | 'exclude';

export function tagStateOf(filter: TagFilter, tag: string): TagState {
    if (filter.require.includes(tag)) return 'require';
    return filter.exclude.includes(tag) ? 'exclude' : 'off';
}

export function nextTagFilter(filter: TagFilter, tag: string): TagFilter {
    const require = filter.require.filter((t) => t !== tag);
    const exclude = filter.exclude.filter((t) => t !== tag);
    const state = tagStateOf(filter, tag);
    if (state === 'off') return { require: [...require, tag], exclude };
    if (state === 'require') return { require, exclude: [...exclude, tag] };
    return { require, exclude };
}
