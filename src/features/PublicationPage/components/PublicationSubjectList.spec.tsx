import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import PublicationSubjectList from './PublicationSubjectList';

const file = { name: 't1.nii.gz', key: 'd/t1.nii.gz', isFile: true, isFolder: false, datasetId: 'd' };

function showList(overrides: object) {
    const subjects = {
        availableCohorts: [],
        activeCohorts: new Set(),
        loadingSubjects: false,
        subjectError: null,
        datasetsBySubject: [['01', [{ datasetId: 'd', key: 'd/', name: 'd' }]]],
        datasetMetadata: {},
        cohortMap: {},
        expandedSubjects: { '01': true },
        subjectFiles: { '01': [file] },
        loadingSubjectFiles: {},
        ...overrides,
    };
    render(
        <PublicationSubjectList
            subjects={subjects as never}
            search=""
            onSearchChange={vi.fn()}
            collectionKey={null}
            onSubjectDownload={vi.fn()}
            renderFileActions={() => null}
        />
    );
}

const SUBJECT = 'Subject: 01';
const DISCOVERING = 'Discovering subjects...';
const NONE = 'No dataset folders with subject metadata were found.';

it.each([
    {
        state: 'discovery before the error',
        list: { loadingSubjects: true, datasetsBySubject: [], subjectError: 'Denied' },
        shown: DISCOVERING,
    },
    {
        state: 'the error when no subject was found',
        list: { datasetsBySubject: [], subjectError: 'Denied' },
        shown: 'Denied',
    },
    { state: 'the empty text', list: { datasetsBySubject: [] }, shown: NONE },
    { state: 'the subjects', list: {}, shown: SUBJECT },
])('shows $state', ({ list, shown }) => {
    showList(list);
    expect([DISCOVERING, 'Denied', NONE, SUBJECT].filter((text) => screen.queryByText(text))).toEqual([shown]);
});

it.each([
    { state: 'loading before the files', list: { loadingSubjectFiles: { '01': true } }, shown: ['Loading files...'] },
    { state: 'the empty text', list: { subjectFiles: {} }, shown: ['No files found.'] },
    { state: 'the files', list: {}, shown: ['t1.nii.gz'] },
    { state: 'nothing when collapsed', list: { expandedSubjects: {} }, shown: [] },
])('shows $state under a subject', ({ list, shown }) => {
    showList(list);
    const texts = ['Loading files...', 'No files found.', 't1.nii.gz'];
    expect(texts.filter((text) => screen.queryByText(text))).toEqual(shown);
});
