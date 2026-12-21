import { fireEvent, render, screen } from '@testing-library/react';
import { ComponentProps } from 'react';
import { expect, it, vi } from 'vitest';
import PublicationSettingsGroupInteractivePicker from './PublicationSettingsGroupInteractivePicker';

type PickerProps = ComponentProps<typeof PublicationSettingsGroupInteractivePicker>;

const viewer = { _id: 'v', ui: 'niivue', name: 'NiiVue' };
const LOADING = 'Loading viewers...';
const FAILED = 'Viewers could not be loaded for this datatype.';
const EMPTY = 'No web-based viewers available for this datatype.';

it.each([
    { state: 'loading first', isLoading: true, isError: true, viewers: [viewer], shown: LOADING },
    { state: 'the error before the viewers', isLoading: false, isError: true, viewers: [viewer], shown: FAILED },
    { state: 'the viewers', isLoading: false, isError: false, viewers: [viewer], shown: 'NiiVue' },
    { state: 'the empty text', isLoading: false, isError: false, viewers: [], shown: EMPTY },
])('shows $state', ({ isLoading, isError, viewers, shown }) => {
    const addViewer = vi.fn();
    const dataset = { _id: 'd', datatype: 't1' };
    const form = {
        groupIndex: 2,
        interactiveAddDatasetIdByGroup: { 2: 'd' },
        interactiveDatasetsQuery: {},
        interactiveDatasetsByDatatype: {},
        availableInteractiveDatasets: [dataset],
        interactiveDatatypeLoadingById: new Map([['t1', isLoading]]),
        interactiveDatatypeErrorById: new Map([['t1', isError]]),
        interactiveDatasetById: new Map([['d', dataset]]),
        interactiveViewerOptionsForGroup: () => viewers,
        addInteractiveViewerFromDataset: addViewer,
    };
    render(<PublicationSettingsGroupInteractivePicker {...(form as unknown as PickerProps)} />);
    expect([LOADING, FAILED, EMPTY, 'NiiVue'].filter((text) => screen.queryByText(text))).toEqual([shown]);
    if (shown === 'NiiVue') {
        fireEvent.click(screen.getByText('NiiVue'));
        expect(addViewer).toHaveBeenCalledWith(2, 'niivue');
    }
});
