import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import CollectionOverview from './CollectionOverview';

const collectionState = vi.hoisted(() => ({ license: undefined as string | undefined }));
vi.mock('@/features/Collection/contexts/CollectionNavigationContext', () => ({
    useCollectionNavigation: () => ({ collectionId: 'c', goToLibrary: vi.fn() }),
}));
vi.mock('@/domains/collection/useGetDataladCollectionById', () => ({
    default: () => ({
        data: { _id: 'c', path: 'OpenNeuro/ds1', dataset_description: { License: collectionState.license } },
        isError: false,
    }),
}));
vi.mock('./components/CollectionPageHeader', () => ({ default: () => null }));
vi.mock('./components/CollectionPageSidebar', () => ({ default: () => null }));

it.each([
    { state: 'a known license in any case with its link', license: 'CC0', shown: ['View license'] },
    { state: 'the text of an unknown license', license: 'Custom terms', shown: ['Custom terms'] },
    { state: 'that there is no license', license: undefined, shown: ['No license'] },
])('shows $state', ({ license, shown }) => {
    collectionState.license = license;
    render(<CollectionOverview />);
    expect(['View license', 'Custom terms', 'No license'].filter((text) => screen.queryByText(text))).toEqual(shown);
});
