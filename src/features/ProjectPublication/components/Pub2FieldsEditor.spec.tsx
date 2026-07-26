import { ChakraProvider } from '@chakra-ui/react';
import { ThemeProvider } from '@mui/material';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { AxiosRequestConfig } from 'axios';
import { IPublication } from '@/models/Publication.model';
import themeMui from '@/themeMui';
import Pub2FieldsEditor from './Pub2FieldsEditor';

const mockAxiosGet = vi.hoisted(() => vi.fn());

vi.mock('@/contexts/AuthContext', () => ({
    useAuth: () => ({ auth: { payload: { scopes: {} } } }),
}));

vi.mock('@/axios.config', () => ({
    default: { get: mockAxiosGet },
}));

const dataset = {
    _id: 'dataset-1',
    project: 'project-1',
    datatype: { _id: 'datatype-1', name: 'neuro/anat/t1w' },
    datatype_tags: ['T1w'],
    meta: { subject: 'subject-1', session: 'session-1' },
    size: 1024,
    status: 'stored',
    storage: 's3fs',
    storage_config: { bucket: 'brainlife', prefix: 'archive/project-1/dataset-1/' },
};

const publication: IPublication = {
    _id: 'publication-1',
    project: 'project-1',
    groups: [
        {
            name: 'Group 1',
            interactiveVisualizations: [
                {
                    viewer: 'niivue',
                    datatype: 'neuro/anat/t1w',
                    dataset_id: 'dataset-1',
                    caption: 'Existing viewer',
                    autoload: true,
                },
            ],
        },
    ],
};

function renderEditor(onPublicationChange = vi.fn(), publicationValue = publication) {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
    });

    render(
        <QueryClientProvider client={queryClient}>
            <ThemeProvider theme={themeMui}>
                <ChakraProvider>
                    <Pub2FieldsEditor
                        publication={publicationValue}
                        onPublicationChange={onPublicationChange}
                        section="groups"
                    />
                </ChakraProvider>
            </ThemeProvider>
        </QueryClientProvider>
    );

    return onPublicationChange;
}

function renderExternallyNavigatedEditor({
    onSelectedGroupIndexChange = vi.fn(),
    onSelectedGroupPanelChange = vi.fn(),
    selectedGroupPanel = 'overview',
    onPublicationChange = vi.fn(),
    publicationValue = publication,
}: {
    onSelectedGroupIndexChange?: (groupIndex: number) => void;
    onSelectedGroupPanelChange?: (panel: 'manage' | 'overview' | 'people' | 'data' | 'media') => void;
    selectedGroupPanel?: 'manage' | 'overview' | 'people' | 'data' | 'media';
    onPublicationChange?: (publication: IPublication) => void;
    publicationValue?: IPublication;
} = {}) {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
    });

    render(
        <QueryClientProvider client={queryClient}>
            <ThemeProvider theme={themeMui}>
                <ChakraProvider>
                    <Pub2FieldsEditor
                        publication={publicationValue}
                        onPublicationChange={onPublicationChange}
                        section="groups"
                        selectedGroupIndex={0}
                        onSelectedGroupIndexChange={onSelectedGroupIndexChange}
                        selectedGroupPanel={selectedGroupPanel}
                        onSelectedGroupPanelChange={onSelectedGroupPanelChange}
                        externalGroupNavigation
                    />
                </ChakraProvider>
            </ThemeProvider>
        </QueryClientProvider>
    );
}

function renderControlledEditor(publicationValue: IPublication) {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
    });

    function ControlledEditor() {
        const [value, setValue] = useState(publicationValue);
        return <Pub2FieldsEditor publication={value} onPublicationChange={setValue} section="groups" />;
    }

    render(
        <QueryClientProvider client={queryClient}>
            <ThemeProvider theme={themeMui}>
                <ChakraProvider>
                    <ControlledEditor />
                </ChakraProvider>
            </ThemeProvider>
        </QueryClientProvider>
    );
}

function openGroupPanel(name: 'Overview' | 'People' | 'Data' | 'Media') {
    fireEvent.click(screen.getByRole('tab', { name }));
}

describe('Pub2FieldsEditor interactive viewers', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        const get = async (url: string, config?: AxiosRequestConfig) => {
            if (url.endsWith('dataset/cohort-summary')) {
                expect(config?.params?.project).toBe('project-1');
                return { data: { counts: { HCP: 12, CamCAN: 8, PING: 4 }, total: 24 } };
            }

            if (url.endsWith('datatype')) {
                return {
                    data: {
                        datatypes: [
                            {
                                _id: 'datatype-1',
                                name: 'neuro/anat/t1w',
                                uis: [
                                    {
                                        _id: 'ui-1',
                                        ui: 'niivue',
                                        name: 'NiiVue',
                                        desc: 'Web-based neuroimaging viewer',
                                    },
                                ],
                            },
                        ],
                    },
                };
            }

            if (url.endsWith('dataset')) {
                expect(config?.params?.populate).toBe('datatype');
                return { data: { datasets: [dataset] } };
            }

            throw new Error(`Unexpected request: ${url}`);
        };
        mockAxiosGet.mockImplementation(get);
    });

    it('keeps authors and affiliations together in the People panel', async () => {
        const longAffiliation =
            'Brainlife Research Lab and Center for Advanced Computational Neuroimaging and Biomedical Engineering';
        const onPublicationChange = renderEditor(vi.fn(), {
            ...publication,
            groups: [
                {
                    name: 'Group 1',
                    affiliations: [longAffiliation, 'Imaging Center'],
                    authors: [{ name: 'Researcher One', aff: [0] }],
                },
            ],
        });

        expect(screen.queryByText('Authors')).not.toBeInTheDocument();

        openGroupPanel('People');

        expect(screen.getByText('Affiliations', { selector: 'p' })).toBeInTheDocument();
        expect(screen.getByText('Authors')).toBeInTheDocument();
        expect(screen.getByDisplayValue(longAffiliation)).toHaveAttribute('title', longAffiliation);
        expect(screen.getByDisplayValue('Researcher One')).toBeInTheDocument();
        expect(screen.queryByText('Click numbered badges')).not.toBeInTheDocument();

        const affiliationButton = screen.getByRole('button', { name: 'Affiliations for Researcher One' });
        expect(affiliationButton).toHaveAttribute('title', longAffiliation);
        fireEvent.click(affiliationButton);
        expect(await screen.findByRole('menuitemcheckbox', { name: longAffiliation })).toBeInTheDocument();
        fireEvent.click(await screen.findByRole('menuitemcheckbox', { name: 'Imaging Center' }));
        expect(onPublicationChange.mock.calls.at(-1)?.[0].groups?.[0].authors?.[0]).toEqual({
            name: 'Researcher One',
            aff: [0, 1],
        });
        fireEvent.keyDown(document, { key: 'Escape' });

        openGroupPanel('Data');

        expect(screen.queryByText('Authors')).not.toBeInTheDocument();
        expect(screen.queryByDisplayValue('Researcher One')).not.toBeInTheDocument();
        expect(screen.getByText('Files')).toBeInTheDocument();
    });

    it('shows saved identities and adds a viewer through dataset then datatype selection', async () => {
        const onPublicationChange = renderEditor();
        openGroupPanel('Media');

        expect(screen.getByText('niivue')).toBeInTheDocument();
        expect(screen.getByText('neuro/anat/t1w')).toBeInTheDocument();
        expect(screen.getByText('dataset-1')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Add Interactive Viewer' }));

        const datasetSelect = await screen.findByRole('combobox', { name: '1. Select Dataset' });
        await waitFor(() => expect(screen.getByRole('option', { name: /subject-1.*dataset-1/ })).toBeInTheDocument());
        fireEvent.change(datasetSelect, { target: { value: 'dataset-1' } });

        const viewerButton = await screen.findByRole('button', { name: /NiiVue/ });
        fireEvent.click(viewerButton);

        expect(onPublicationChange).toHaveBeenCalledWith(
            expect.objectContaining({
                groups: [
                    expect.objectContaining({
                        interactiveVisualizations: expect.arrayContaining([
                            expect.objectContaining({
                                viewer: 'niivue',
                                datatype: 'neuro/anat/t1w',
                                dataset_id: 'dataset-1',
                                s3bucket: 'brainlife',
                                s3prefix: 'archive/project-1/dataset-1/',
                                autoload: true,
                            }),
                        ]),
                    }),
                ],
            })
        );
    });

    it('hides unused media sections and reveals the selected type after adding it', () => {
        renderControlledEditor({
            ...publication,
            groups: [
                {
                    ...publication.groups?.[0],
                    interactiveVisualizations: [],
                },
            ],
        });
        openGroupPanel('Media');

        expect(screen.queryByRole('button', { name: 'Add Image' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Add Interactive Viewer' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Add External Link' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Add Video' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Add Link / Asset' })).not.toBeInTheDocument();

        fireEvent.change(screen.getByRole('combobox', { name: 'Media type' }), { target: { value: 'video' } });
        fireEvent.click(screen.getByRole('button', { name: 'Add media item' }));

        expect(screen.getByRole('button', { name: 'Add Video' })).toBeInTheDocument();
        expect(screen.getByPlaceholderText('https://example.com/movie.mp4')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Add Image' })).not.toBeInTheDocument();
    });

    it('loads project cohorts and persists the publication allow-list', async () => {
        const onPublicationChange = vi.fn();
        renderEditor(onPublicationChange, {
            ...publication,
            groups: [
                {
                    ...publication.groups?.[0],
                    cohortRestrict: true,
                    allowedCohorts: ['HCP'],
                },
            ],
        });
        openGroupPanel('Data');

        const ping = await screen.findByRole('checkbox', { name: 'PING (4)' });
        expect(screen.getByRole('checkbox', { name: 'HCP (12)' })).toBeChecked();
        expect(screen.getByRole('checkbox', { name: 'CamCAN (8)' })).not.toBeChecked();

        fireEvent.click(ping);

        expect(onPublicationChange).toHaveBeenCalledWith(
            expect.objectContaining({
                groups: [
                    expect.objectContaining({
                        cohortRestrict: true,
                        allowedCohorts: ['HCP', 'PING'],
                    }),
                ],
            })
        );
    });

    it('keeps saved cohort restrictions editable when cohort counts fail to load', async () => {
        mockAxiosGet.mockRejectedValue(new Error('cohort summary unavailable'));

        renderEditor(vi.fn(), {
            ...publication,
            groups: [
                {
                    ...publication.groups?.[0],
                    cohortRestrict: true,
                    allowedCohorts: ['HCP'],
                },
            ],
        });
        openGroupPanel('Data');

        expect(await screen.findByRole('checkbox', { name: 'HCP' })).toBeChecked();
        expect(await screen.findByText(/Project cohort counts could not be loaded/)).toBeInTheDocument();
    });

    it('preserves legacy subject tabs and updates only the active subject', () => {
        const onPublicationChange = renderEditor(vi.fn(), {
            ...publication,
            groups: [
                {
                    ...publication.groups?.[0],
                    selectedPaths: ['shared/'],
                    subjects: [
                        { label: 'Subject 1', paths: ['subject-1/', 'shared/'] },
                        { label: 'Subject 2', paths: ['subject-2/'] },
                    ],
                },
            ],
        });
        openGroupPanel('Data');

        expect(screen.queryByText('Dataset mode')).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Subject 1 2' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Subject 2 1' })).toBeInTheDocument();
        const pathList = screen.getByPlaceholderText('One path per line');
        expect(pathList).toHaveValue('subject-1/\nshared/');

        fireEvent.click(screen.getByRole('button', { name: 'Subject 2 1' }));
        expect(pathList).toHaveValue('subject-2/');
        fireEvent.change(screen.getByRole('textbox', { name: 'Subject label' }), {
            target: { value: 'Control' },
        });

        expect(onPublicationChange).toHaveBeenCalledWith(
            expect.objectContaining({
                groups: [
                    expect.objectContaining({
                        selectedPaths: ['shared/'],
                        subjects: [
                            { label: 'Subject 1', paths: ['subject-1/', 'shared/'] },
                            { label: 'Control', paths: ['subject-2/'] },
                        ],
                    }),
                ],
            })
        );
    });

    it('adds and removes subjects while keeping each subject path list independent', () => {
        renderControlledEditor({
            ...publication,
            groups: [
                {
                    ...publication.groups?.[0],
                    selectedPaths: ['shared/'],
                    subjects: [],
                },
            ],
        });
        openGroupPanel('Data');

        const flatPathList = screen.getByPlaceholderText('One path per line');
        expect(flatPathList).toHaveValue('shared/');
        fireEvent.click(screen.getByRole('button', { name: 'Add Subject' }));

        fireEvent.change(screen.getByRole('textbox', { name: 'Subject label' }), {
            target: { value: 'Participant 1' },
        });
        fireEvent.change(screen.getByPlaceholderText('One path per line'), {
            target: { value: 'participant-1/' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Add' }));

        const secondSubjectPathList = screen.getByPlaceholderText('One path per line');
        expect(secondSubjectPathList).toHaveValue('');
        fireEvent.change(secondSubjectPathList, { target: { value: 'participant-2/' } });

        fireEvent.click(screen.getByRole('button', { name: 'Participant 1 1' }));
        expect(screen.getByPlaceholderText('One path per line')).toHaveValue('participant-1/');
        fireEvent.click(screen.getByRole('button', { name: 'Subject 2 1' }));
        expect(screen.getByPlaceholderText('One path per line')).toHaveValue('participant-2/');

        fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
        expect(screen.queryByRole('button', { name: 'Subject 2 1' })).not.toBeInTheDocument();
        expect(screen.getByPlaceholderText('One path per line')).toHaveValue('participant-1/');
    });

    it('renders only the selected group and switches without changing publication data', () => {
        const onPublicationChange = renderEditor(vi.fn(), {
            ...publication,
            groups: [
                { ...publication.groups?.[0], name: 'Structural group', desc: 'Structural description' },
                { ...publication.groups?.[0], name: 'Diffusion group', desc: 'Diffusion description' },
            ],
        });

        expect(screen.getByDisplayValue('Structural description')).toBeInTheDocument();
        expect(screen.queryByDisplayValue('Diffusion description')).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: /2 Diffusion group/ }));

        expect(screen.getByDisplayValue('Diffusion description')).toBeInTheDocument();
        expect(screen.queryByDisplayValue('Structural description')).not.toBeInTheDocument();
        expect(onPublicationChange).not.toHaveBeenCalled();
    });

    it('uses page-level group navigation without duplicating editor controls', () => {
        renderExternallyNavigatedEditor();

        expect(screen.queryByRole('tablist', { name: 'Group editor sections' })).not.toBeInTheDocument();
        expect(screen.queryByRole('complementary', { name: 'Publication groups' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Add Group' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /Move Group 1/ })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /Delete Group 1/ })).not.toBeInTheDocument();
        expect(screen.getByDisplayValue('Group 1')).toBeInTheDocument();
    });

    it('manages group order, deletion, and creation in the dedicated manager', () => {
        const onPublicationChange = vi.fn();
        renderExternallyNavigatedEditor({
            selectedGroupPanel: 'manage',
            onPublicationChange,
            publicationValue: {
                ...publication,
                groups: [{ name: 'Group 1' }, { name: 'Group 2' }],
            },
        });

        expect(screen.getByRole('heading', { name: 'Manage groups' })).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Move Group 1 down' }));
        expect(
            onPublicationChange.mock.calls.at(-1)?.[0].groups?.map((group: { name?: string }) => group.name)
        ).toEqual(['Group 2', 'Group 1']);

        fireEvent.click(screen.getByRole('button', { name: 'Delete Group 2' }));
        expect(screen.getByRole('heading', { name: 'Delete Group 2?' })).toBeInTheDocument();
        expect(onPublicationChange).toHaveBeenCalledTimes(1);
        fireEvent.click(screen.getByRole('button', { name: 'Delete group' }));
        expect(
            onPublicationChange.mock.calls.at(-1)?.[0].groups?.map((group: { name?: string }) => group.name)
        ).toEqual(['Group 1']);

        fireEvent.click(screen.getByRole('button', { name: 'Add Group' }));
        expect(onPublicationChange.mock.calls.at(-1)?.[0].groups).toHaveLength(3);
    });

    it('keeps the manager selected while an empty publication draft initializes', () => {
        const onSelectedGroupIndexChange = vi.fn();
        renderExternallyNavigatedEditor({
            selectedGroupPanel: 'manage',
            onSelectedGroupIndexChange,
            publicationValue: { ...publication, groups: [] },
        });

        expect(screen.getByRole('heading', { name: 'Manage groups' })).toBeInTheDocument();
        expect(onSelectedGroupIndexChange).not.toHaveBeenCalled();
    });
});
