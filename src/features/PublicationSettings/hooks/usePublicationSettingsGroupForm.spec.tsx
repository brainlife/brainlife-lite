import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { IPublicationDetail } from '@/domains/publication/Publication.model';
import usePublicationSettingsGroupForm from './usePublicationSettingsGroupForm';

const mockAxiosGet = vi.hoisted(() => vi.fn());
const mockScopes = vi.hoisted(() => ({ current: {} as Record<string, string[]> }));

vi.mock('@/app/AuthContext', () => ({
    useAuth: () => ({ auth: { payload: { scopes: mockScopes.current } } }),
}));

vi.mock('@/app/axios.config', () => ({
    default: { get: mockAxiosGet },
}));

const datatype = { _id: 'datatype-1', name: 'neuro/anat/t1w' };
const storedDataset = (id: string, overrides: Record<string, unknown> = {}) => ({
    _id: id,
    project: 'project-1',
    datatype,
    storage: 's3fs',
    storage_config: { bucket: 'brainlife', prefix: `archive/project-1/${id}/` },
    ...overrides,
});

const existingViewer = { viewer: 'niivue', datatype: 'neuro/anat/t1w', dataset_id: 'dataset-1', caption: 'old' };

function buildPublication(subjects: Array<{ label: string; paths: string[] }> = []) {
    return {
        _id: 'publication-1',
        project: 'project-1',
        groups: [{ name: 'Group 1', interactiveVisualizations: [existingViewer], subjects }],
    } as unknown as IPublicationDetail;
}

function renderForm(publication = buildPublication()) {
    const updateGroup = vi.fn();
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    const hook = renderHook(() => usePublicationSettingsGroupForm(publication, 0, updateGroup), { wrapper });
    return { ...hook, updateGroup };
}

describe('usePublicationSettingsGroupForm', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockScopes.current = {};
        mockAxiosGet.mockImplementation(async (url: string) => {
            if (url.endsWith('dataset/cohort-summary')) return { data: { counts: {}, total: 0 } };
            if (url.endsWith('datatype')) return { data: { datatypes: [] } };
            if (url.endsWith('dataset')) {
                return {
                    data: {
                        datasets: [
                            storedDataset('dataset-1'),
                            storedDataset('no-datatype', { datatype: undefined }),
                            storedDataset('no-storage', { storage: 'dsc', storage_config: undefined }),
                            { ...storedDataset('no-id'), _id: undefined },
                        ],
                    },
                };
            }
            throw new Error(`Unexpected request: ${url}`);
        });
    });

    it('is a Brainlife admin only with the warehouse admin scope', () => {
        expect(renderForm().result.current.isBrainlifeAdmin).toBe(false);
        mockScopes.current = { warehouse: ['submit'] };
        expect(renderForm().result.current.isBrainlifeAdmin).toBe(false);
        mockScopes.current = { auth: ['admin'] };
        expect(renderForm().result.current.isBrainlifeAdmin).toBe(false);
        mockScopes.current = { warehouse: ['submit', 'admin'] };
        expect(renderForm().result.current.isBrainlifeAdmin).toBe(true);
    });

    it('opens the picker for an interactive item without updating the group', () => {
        const { result, updateGroup } = renderForm();
        act(() => result.current.addMediaItem(0, 'interactive'));
        expect(updateGroup).not.toHaveBeenCalled();
        expect(result.current.interactiveAddOpenByGroup[0]).toBe(true);
        expect(result.current.interactiveAddDatasetIdByGroup[0]).toBe('');
    });

    it('updates the group with the patch for an image item', () => {
        const { result, updateGroup } = renderForm();
        act(() => result.current.addMediaItem(0, 'image'));
        expect(updateGroup).toHaveBeenCalledWith(0, { visualizations: [{ url: '', caption: '' }] });
        expect(result.current.interactiveAddOpenByGroup[0]).toBeUndefined();
    });

    it('keeps only datasets with an id, a datatype and publishable storage', async () => {
        const { result } = renderForm();
        act(() => result.current.addMediaItem(0, 'interactive'));
        await waitFor(() => expect(result.current.availableInteractiveDatasets).toHaveLength(1));
        expect(result.current.availableInteractiveDatasets.map((dataset) => dataset._id)).toEqual(['dataset-1']);
    });

    it('adds a viewer after the saved ones, then closes and resets the picker', async () => {
        const { result, updateGroup } = renderForm();
        act(() => result.current.addMediaItem(0, 'interactive'));
        await waitFor(() => expect(result.current.interactiveDatasetById.has('dataset-1')).toBe(true));
        act(() => result.current.onInteractiveDatasetChosen(0, 'dataset-1'));
        act(() => result.current.addInteractiveViewerFromDataset(0, 'niivue'));

        expect(updateGroup).toHaveBeenCalledTimes(1);
        const patch = updateGroup.mock.calls[0][1];
        expect(patch.interactiveVisualizations).toHaveLength(2);
        expect(patch.interactiveVisualizations[0]).toEqual(existingViewer);
        expect(patch.interactiveVisualizations[1]).toMatchObject({
            viewer: 'niivue',
            dataset_id: 'dataset-1',
            datatype: 'neuro/anat/t1w',
            s3bucket: 'brainlife',
            s3prefix: 'archive/project-1/dataset-1/',
        });
        expect(result.current.interactiveAddOpenByGroup[0]).toBe(false);
        expect(result.current.interactiveAddDatasetIdByGroup[0]).toBe('');
    });

    it('ignores a viewer choice before a dataset is chosen', () => {
        const { result, updateGroup } = renderForm();
        act(() => result.current.addInteractiveViewerFromDataset(0, 'niivue'));
        expect(updateGroup).not.toHaveBeenCalled();
    });

    describe('removeSubject', () => {
        const subjects = ['a', 'b', 'c', 'd'].map((label) => ({ label, paths: [] }));

        function renderWithActiveSubject(activeIndex: number) {
            const rendered = renderForm(buildPublication(subjects));
            act(() => rendered.result.current.setActiveSubjectTabByGroup({ 0: activeIndex }));
            expect(rendered.result.current.activeSubjectIndex).toBe(activeIndex);
            return rendered;
        }

        it('moves the active tab back when a subject before it is removed', () => {
            const { result } = renderWithActiveSubject(2);
            act(() => result.current.removeSubject(0, 0));
            expect(result.current.activeSubjectIndex).toBe(1);
        });

        it('keeps the same position when the active subject is removed', () => {
            const { result } = renderWithActiveSubject(1);
            act(() => result.current.removeSubject(0, 1));
            expect(result.current.activeSubjectIndex).toBe(1);
        });

        it('moves the active tab to the new last subject when the last subject is removed', () => {
            const { result } = renderWithActiveSubject(3);
            act(() => result.current.removeSubject(0, 3));
            expect(result.current.activeSubjectIndex).toBe(2);
            expect(result.current.activeSubject?.label).toBe('c');
        });

        it('keeps the active tab when a subject after it is removed', () => {
            const { result } = renderWithActiveSubject(1);
            act(() => result.current.removeSubject(0, 3));
            expect(result.current.activeSubjectIndex).toBe(1);
        });
    });
});
