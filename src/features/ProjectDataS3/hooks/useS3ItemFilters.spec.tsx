import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';
import type { S3Item } from '../s3.helpers';
import useS3ItemFilters from './useS3ItemFilters';

const file = (name: string, size: number, modified: string): S3Item => ({
    name,
    path: name,
    type: 'file',
    size,
    modified,
    selected: false,
});
const items = [file('b.txt', 20, '2024-01-01'), file('a.txt', 30, '2024-03-01'), file('c.png', 10, '2024-02-01')];
const names = (result: { current: { filteredS3Items: S3Item[] } }) => result.current.filteredS3Items.map((i) => i.name);

it('filters the items by name and extension', () => {
    const { result } = renderHook(() => useS3ItemFilters(items));
    act(() => result.current.setNameFilter('a'));
    expect(names(result)).toEqual(['a.txt']);
    act(() => result.current.setNameFilter(''));
    act(() => result.current.setTypeFilter('png'));
    expect(names(result)).toEqual(['c.png']);
});

it('cycles a column sort through ascending, descending and off', () => {
    const { result } = renderHook(() => useS3ItemFilters(items));
    act(() => result.current.handleSizeSortToggle());
    expect(result.current.sortBySize).toBe('asc');
    expect(names(result)).toEqual(['c.png', 'b.txt', 'a.txt']);
    act(() => result.current.handleSizeSortToggle());
    expect(result.current.sortBySize).toBe('desc');
    expect(names(result)).toEqual(['a.txt', 'b.txt', 'c.png']);
    act(() => result.current.handleSizeSortToggle());
    expect(result.current.sortBySize).toBeUndefined();
    expect(names(result)).toEqual(['b.txt', 'a.txt', 'c.png']);
});

it('keeps only one column sorted at a time', () => {
    const { result } = renderHook(() => useS3ItemFilters(items));
    act(() => result.current.handleSizeSortToggle());
    act(() => result.current.handleModifiedSortToggle());
    expect([result.current.sortBySize, result.current.sortByModified, result.current.sortByName]).toEqual([
        undefined,
        'asc',
        undefined,
    ]);
    act(() => result.current.handleNameSortToggle());
    expect([result.current.sortBySize, result.current.sortByModified, result.current.sortByName]).toEqual([
        undefined,
        undefined,
        'asc',
    ]);
    act(() => result.current.handleSizeSortToggle());
    expect([result.current.sortBySize, result.current.sortByModified, result.current.sortByName]).toEqual([
        'asc',
        undefined,
        undefined,
    ]);
});

it('resets each of the other sorted columns when a column is chosen', () => {
    const { result } = renderHook(() => useS3ItemFilters(items));
    const toggles = {
        size: () => result.current.handleSizeSortToggle(),
        modified: () => result.current.handleModifiedSortToggle(),
        name: () => result.current.handleNameSortToggle(),
    };
    const sorted = () => ({
        size: result.current.sortBySize,
        modified: result.current.sortByModified,
        name: result.current.sortByName,
    });
    for (const previous of Object.keys(toggles) as (keyof typeof toggles)[]) {
        for (const chosen of Object.keys(toggles) as (keyof typeof toggles)[]) {
            if (previous === chosen) continue;
            act(toggles[previous]);
            expect(sorted()[previous]).toBeDefined();
            act(toggles[chosen]);
            expect(sorted()).toEqual({ size: undefined, modified: undefined, name: undefined, [chosen]: 'asc' });
            act(toggles[chosen]);
            act(toggles[chosen]);
            expect(sorted()[chosen]).toBeUndefined();
        }
    }
});
