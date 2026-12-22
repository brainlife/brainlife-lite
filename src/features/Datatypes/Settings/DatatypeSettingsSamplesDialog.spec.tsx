import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import DatatypeSettingsSamplesDialog from './DatatypeSettingsSamplesDialog';

const pagination = vi.hoisted(() => ({ value: {} as object }));
vi.mock('@/app/AuthContext', () => ({ useAuth: () => ({ auth: { payload: { sub: 1 } } }) }));
vi.mock('@/domains/dataset/useDatasetPagination', () => ({
    default: () => ({ count: 0, pageIndex: 0, pageSize: 10, ...pagination.value }),
}));
vi.mock('@/domains/project/SelectUserProject', () => ({
    default: ({ onChange }: { onChange: (event: unknown, project: object) => void }) => (
        <button onClick={() => onChange(null, { _id: 'p', name: 'Aging' })}>choose</button>
    ),
}));
vi.mock('@/ui/InputDebounced', () => ({
    default: ({ onDebouncedChange }: { onDebouncedChange: (search: string) => void }) => (
        <button onClick={() => onDebouncedChange('sub-9')}>search</button>
    ),
}));
vi.mock('@/features/Datatypes/Settings/DatatypeSettingsSamplesDialogList', () => ({
    default: ({ datasets }: { datasets: unknown[] }) => <div>{`list of ${datasets.length}`}</div>,
}));

const FAILED = 'Datasets for this project could not be loaded.';
const MESSAGES = /^(Choose a project to|Datasets for|No datasets match|This project has no|list of)/;
const shownMessages = () => screen.queryAllByText(MESSAGES).map((element) => element.textContent);

function openDialog(state: object) {
    pagination.value = { datasets: [], isLoading: false, isFetching: false, isError: false, ...state };
    render(
        <DatatypeSettingsSamplesDialog
            open
            datatypeId="t1"
            datatypeName="neuro/anat/t1w"
            existingIds={[]}
            onClose={vi.fn()}
            onAdd={vi.fn()}
        />
    );
}

it('asks for a project first', () => {
    openDialog({ isLoading: true });
    expect(shownMessages()).toEqual(['Choose a project to browse its datasets.']);
});

it.each([
    { state: 'only a spinner while loading', query: { isLoading: true, isError: true }, shown: [] },
    { state: 'the error', query: { isError: true }, shown: [FAILED] },
    { state: 'the datasets', query: { datasets: [{ _id: 'd' }] }, shown: ['list of 1'] },
])('shows $state for a chosen project', ({ query, shown }) => {
    openDialog(query);
    fireEvent.click(screen.getByText('choose'));
    expect(shownMessages()).toEqual(shown);
});

it('names the datatype or the search when there are no datasets', () => {
    openDialog({});
    fireEvent.click(screen.getByText('choose'));
    expect(shownMessages()).toEqual(['This project has no anat/t1w datasets.']);
    fireEvent.click(screen.getByText('search'));
    expect(shownMessages()).toEqual(['No datasets match "sub-9".']);
});
