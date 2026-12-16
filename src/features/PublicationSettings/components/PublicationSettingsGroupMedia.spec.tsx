import { ThemeProvider } from '@mui/material';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import type { IPublicationDetail, IPublicationGroup } from '@/domains/publication/Publication.model';
import theme from '@/app/theme';
import usePublicationSettingsGroupForm from '@/features/PublicationSettings/hooks/usePublicationSettingsGroupForm';
import PublicationSettingsGroupMedia from './PublicationSettingsGroupMedia';

vi.mock('@/app/AuthContext', () => ({
    useAuth: () => ({ auth: { payload: { scopes: {} } } }),
}));

vi.mock('@/app/axios.config', () => ({
    default: { get: vi.fn().mockResolvedValue({ data: { datasets: [], datatypes: [], counts: {} } }) },
}));

// One stable updateGroup, as PublicationSettingsGroupForm provides, so only the memo's group fields decide re-renders.
const updateGroup = vi.fn();

function MediaHarness({ group }: { group: IPublicationGroup }) {
    const publication = { _id: 'p', project: 'project-1', groups: [group] } as unknown as IPublicationDetail;
    const form = usePublicationSettingsGroupForm(publication, 0, updateGroup);
    return (
        <PublicationSettingsGroupMedia
            groupIndex={0}
            updateGroup={updateGroup}
            group={form.group}
            mediaDraftTypeByGroup={form.mediaDraftTypeByGroup}
            setMediaDraftTypeByGroup={form.setMediaDraftTypeByGroup}
            addMediaItem={form.addMediaItem}
            interactiveAddOpenByGroup={form.interactiveAddOpenByGroup}
            setInteractiveAddOpenByGroup={form.setInteractiveAddOpenByGroup}
            interactiveAddDatasetIdByGroup={form.interactiveAddDatasetIdByGroup}
            setInteractiveAddDatasetIdByGroup={form.setInteractiveAddDatasetIdByGroup}
            interactiveDatasetsQuery={form.interactiveDatasetsQuery}
            interactiveDatasetsByDatatype={form.interactiveDatasetsByDatatype}
            availableInteractiveDatasets={form.availableInteractiveDatasets}
            onInteractiveDatasetChosen={form.onInteractiveDatasetChosen}
            interactiveDatatypeLoadingById={form.interactiveDatatypeLoadingById}
            interactiveDatatypeErrorById={form.interactiveDatatypeErrorById}
            interactiveDatasetById={form.interactiveDatasetById}
            interactiveViewerOptionsForGroup={form.interactiveViewerOptionsForGroup}
            addInteractiveViewerFromDataset={form.addInteractiveViewerFromDataset}
            savedInteractiveDatasetsQuery={form.savedInteractiveDatasetsQuery}
        />
    );
}

function renderMedia(group: Partial<IPublicationGroup>) {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const ui = (value: Partial<IPublicationGroup>) => (
        <QueryClientProvider client={queryClient}>
            <ThemeProvider theme={theme}>
                <MediaHarness group={{ name: 'Group 1', ...value } as IPublicationGroup} />
            </ThemeProvider>
        </QueryClientProvider>
    );
    const rendered = render(ui(group));
    return (value: Partial<IPublicationGroup>) => rendered.rerender(ui(value));
}

describe('PublicationSettingsGroupMedia memoization', () => {
    it('shows new images when group.visualizations changes', () => {
        const rerender = renderMedia({ visualizations: [{ url: 'http://img-one', caption: '' }] });
        expect(screen.getByDisplayValue('http://img-one')).toBeInTheDocument();
        rerender({ visualizations: [{ url: 'http://img-two', caption: '' }] });
        expect(screen.queryByDisplayValue('http://img-one')).not.toBeInTheDocument();
        expect(screen.getByDisplayValue('http://img-two')).toBeInTheDocument();
    });

    it('shows new viewers when group.interactiveVisualizations changes', () => {
        const viewer = (datasetId: string) =>
            ({ viewer: 'niivue', datatype: 'neuro/anat/t1w', dataset_id: datasetId, autoload: true }) as never;
        const rerender = renderMedia({ interactiveVisualizations: [viewer('dataset-one')] });
        expect(screen.getByText('dataset-one')).toBeInTheDocument();
        rerender({ interactiveVisualizations: [viewer('dataset-two')] });
        expect(screen.queryByText('dataset-one')).not.toBeInTheDocument();
        expect(screen.getByText('dataset-two')).toBeInTheDocument();
    });
});
