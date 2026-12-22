import { ThemeProvider } from '@mui/material';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { AxiosRequestConfig } from 'axios';
import { IPublicationDetail } from '@/domains/publication/Publication.model';
import theme from '@/app/theme';
import PublicationSettingsGroups from './PublicationSettingsGroups';

const mockAxiosGet = vi.hoisted(() => vi.fn());

vi.mock('@/app/AuthContext', () => ({
    useAuth: () => ({ auth: { payload: { scopes: {} } } }),
}));

vi.mock('@/app/axios.config', () => ({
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

const publication = {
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
} as unknown as IPublicationDetail;

function renderEditor(onPublicationChange = vi.fn(), publicationValue = publication) {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
    });

    render(
        <QueryClientProvider client={queryClient}>
            <ThemeProvider theme={theme}>
                <PublicationSettingsGroups publication={publicationValue} onPublicationChange={onPublicationChange} />
            </ThemeProvider>
        </QueryClientProvider>
    );

    return onPublicationChange;
}

function renderExternallyNavigatedEditor({
    onSelectedGroupIndexChange = vi.fn(),
    onPublicationChange = vi.fn(),
    publicationValue = publication,
}: {
    onSelectedGroupIndexChange?: (groupIndex: number) => void;
    onPublicationChange?: (publication: IPublicationDetail) => void;
    publicationValue?: IPublicationDetail;
} = {}) {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
    });

    render(
        <QueryClientProvider client={queryClient}>
            <ThemeProvider theme={theme}>
                <PublicationSettingsGroups
                    publication={publicationValue}
                    onPublicationChange={onPublicationChange}
                    selectedGroupIndex={0}
                    onSelectedGroupIndexChange={onSelectedGroupIndexChange}
                    externalGroupNavigation
                />
            </ThemeProvider>
        </QueryClientProvider>
    );
}

function renderControlledEditor(publicationValue: IPublicationDetail) {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
    });

    function ControlledEditor() {
        const [value, setValue] = useState(publicationValue);
        return <PublicationSettingsGroups publication={value} onPublicationChange={setValue} />;
    }

    render(
        <QueryClientProvider client={queryClient}>
            <ThemeProvider theme={theme}>
                <ControlledEditor />
            </ThemeProvider>
        </QueryClientProvider>
    );
}

function emotionRulesFor(element: Element) {
    const classNames = Array.from(element.classList).filter((name) => name.startsWith('css-'));
    return Array.from(document.querySelectorAll('style'))
        .flatMap((style) => Array.from(style.sheet?.cssRules ?? []))
        .map((rule) => rule.cssText)
        .filter((text) => classNames.some((name) => text.includes(`.${name}`)))
        .join('\n');
}

describe('PublicationSettingsGroups interactive viewers', () => {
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

        expect(screen.getByText('Affiliations', { selector: 'label' })).toBeInTheDocument();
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
        fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });

        expect(screen.getByText('Files', { selector: 'label' })).toBeInTheDocument();
    });

    it('shows saved identities and adds a viewer through dataset then datatype selection', async () => {
        const onPublicationChange = renderEditor();
        expect(screen.getByText('niivue')).toBeInTheDocument();
        expect(screen.getByText('neuro/anat/t1w')).toBeInTheDocument();
        expect(screen.getByText('dataset-1')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Interactive Viewer' }));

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

    it('styles the author list only when the group has authors', () => {
        renderEditor(vi.fn(), {
            ...publication,
            groups: [{ name: 'Group 1', affiliations: ['Lab'], authors: [{ name: 'Researcher One', aff: [0] }] }],
        } as unknown as IPublicationDetail);

        const authorRow = screen.getByDisplayValue('Researcher One').closest('.MuiTextField-root')?.parentElement;
        const authorList = authorRow?.parentElement as HTMLElement;
        const listRules = emotionRulesFor(authorList);
        expect(listRules).toContain('background: var(--mui-palette-surfaceMuted)');
        expect(listRules).toContain('overflow: hidden');
        const rowRules = emotionRulesFor(authorRow as HTMLElement);
        expect(rowRules).toContain('grid-template-columns: 60px minmax(0, 1fr) minmax(0, 1fr) 36px');
        expect(rowRules).toContain('@media (max-width:768px)');
        expect(rowRules).toContain('grid-template-columns: minmax(0, 1fr) auto');
    });

    it('leaves the author container unstyled when the group has no authors', () => {
        renderEditor(vi.fn(), {
            ...publication,
            groups: [{ name: 'Group 1', affiliations: ['Lab'], authors: [] }],
        } as unknown as IPublicationDetail);

        const addAuthorButton = screen.getByRole('button', { name: /Author/ });
        const authorContainer = addAuthorButton.previousElementSibling as HTMLElement;
        expect(emotionRulesFor(authorContainer)).not.toContain('surfaceMuted');
        expect(screen.queryByText('Name')).not.toBeInTheDocument();
    });

    it('disables the move buttons at the ends of the author list and truncates long affiliations', () => {
        renderEditor(vi.fn(), {
            ...publication,
            groups: [{ name: 'Group 1', affiliations: ['Lab'], authors: [{ name: 'Only Author', aff: [] }] }],
        } as unknown as IPublicationDetail);

        const moveUp = screen.getByRole('button', { name: 'Move Only Author up' });
        const moveDown = screen.getByRole('button', { name: 'Move Only Author down' });
        expect(moveUp).toBeDisabled();
        expect(moveDown).toBeDisabled();
        const moveRules = emotionRulesFor(moveUp);
        expect(moveRules).toContain(':disabled');
        expect(moveRules).toContain('opacity: 0.35');
        expect(moveRules).toContain('cursor: not-allowed');
        expect(moveRules).toContain(':hover:not(:disabled)');

        const affiliationInput = screen.getByDisplayValue('Lab');
        expect(affiliationInput).toHaveStyle({ minWidth: '0', textOverflow: 'ellipsis' });
    });

    it('styles the interactive viewer choices with a hover state', async () => {
        renderEditor();
        fireEvent.click(screen.getByRole('button', { name: 'Interactive Viewer' }));
        const datasetSelect = await screen.findByRole('combobox', { name: '1. Select Dataset' });
        await waitFor(() => expect(screen.getByRole('option', { name: /subject-1.*dataset-1/ })).toBeInTheDocument());
        fireEvent.change(datasetSelect, { target: { value: 'dataset-1' } });

        const viewerRules = emotionRulesFor(await screen.findByRole('button', { name: /NiiVue/ }));
        expect(viewerRules).toContain('background: var(--mui-palette-background-paper)');
        expect(viewerRules).toContain(':hover');
        expect(viewerRules).toContain('background: var(--mui-palette-action-hover)');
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
        expect(screen.queryByRole('button', { name: 'Add Image' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Add Interactive Viewer' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Add External Link' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Add Video' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Add Link / Asset' })).not.toBeInTheDocument();

        fireEvent.change(screen.getByRole('combobox', { name: 'Media type' }), { target: { value: 'video' } });
        fireEvent.click(screen.getByRole('button', { name: 'Media item' }));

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
        expect(screen.queryByText('Dataset mode')).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: '1 Subject 1' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: '2 Subject 2' })).toBeInTheDocument();
        const pathList = screen.getByPlaceholderText('One path per line');
        expect(pathList).toHaveValue('subject-1/\nshared/');

        fireEvent.click(screen.getByRole('button', { name: '2 Subject 2' }));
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
        const flatPathList = screen.getByPlaceholderText('One path per line');
        expect(flatPathList).toHaveValue('shared/');
        fireEvent.click(screen.getByRole('button', { name: 'Add subject' }));

        fireEvent.change(screen.getByRole('textbox', { name: 'Subject label' }), {
            target: { value: 'Participant 1' },
        });
        fireEvent.change(screen.getByPlaceholderText('One path per line'), {
            target: { value: 'participant-1/' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Add subject' }));

        const secondSubjectPathList = screen.getByPlaceholderText('One path per line');
        expect(secondSubjectPathList).toHaveValue('');
        fireEvent.change(secondSubjectPathList, { target: { value: 'participant-2/' } });

        fireEvent.click(screen.getByRole('button', { name: '1 Participant 1' }));
        expect(screen.getByPlaceholderText('One path per line')).toHaveValue('participant-1/');
        fireEvent.click(screen.getByRole('button', { name: '2 Subject 2' }));
        expect(screen.getByPlaceholderText('One path per line')).toHaveValue('participant-2/');

        fireEvent.click(screen.getByRole('button', { name: 'Remove Subject 2' }));
        fireEvent.click(screen.getByRole('button', { name: 'Remove subject' }));
        expect(screen.queryByRole('button', { name: '2 Subject 2' })).not.toBeInTheDocument();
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

        fireEvent.click(screen.getByRole('button', { name: '2 Diffusion group' }));

        expect(screen.getByDisplayValue('Diffusion description')).toBeInTheDocument();
        expect(screen.queryByDisplayValue('Structural description')).not.toBeInTheDocument();
        expect(onPublicationChange).not.toHaveBeenCalled();
    });

    it('uses page-level group navigation without duplicating editor controls', () => {
        renderExternallyNavigatedEditor();

        expect(screen.queryByRole('tablist', { name: 'Group editor sections' })).not.toBeInTheDocument();
        expect(screen.queryByRole('complementary', { name: 'Publication groups' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Add group' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Actions for Group 1' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Delete Group 1' })).not.toBeInTheDocument();
        expect(screen.getByDisplayValue('Group 1')).toBeInTheDocument();
    });

    it('moves, deletes, and adds groups from the tab bar', () => {
        const onPublicationChange = vi.fn();
        renderEditor(onPublicationChange, {
            ...publication,
            groups: [{ name: 'Group 1' }, { name: 'Group 2' }],
        });

        expect(screen.queryByRole('heading', { name: 'Manage groups' })).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Actions for Group 1' }));
        fireEvent.click(screen.getByRole('menuitem', { name: 'Move right' }));
        expect(
            onPublicationChange.mock.calls.at(-1)?.[0].groups?.map((group: { name?: string }) => group.name)
        ).toEqual(['Group 2', 'Group 1']);

        fireEvent.click(screen.getByRole('button', { name: 'Actions for Group 2' }));
        fireEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
        expect(screen.getByRole('heading', { name: /Delete Group 2\?/ })).toBeInTheDocument();
        expect(onPublicationChange).toHaveBeenCalledTimes(1);
        fireEvent.click(screen.getByRole('button', { name: 'Delete group' }));
        expect(
            onPublicationChange.mock.calls.at(-1)?.[0].groups?.map((group: { name?: string }) => group.name)
        ).toEqual(['Group 1']);

        fireEvent.click(screen.getByRole('button', { name: 'Add group' }));
        const addedGroups = onPublicationChange.mock.calls.at(-1)?.[0].groups;
        expect(addedGroups).toHaveLength(3);
        expect(addedGroups?.at(-1)?.name).toBe('Untitled group 1');
    });

    it('keeps overview edits when a later section updates the group', () => {
        const seenPublications: IPublicationDetail[] = [];

        function Harness() {
            const [value, setValue] = useState<IPublicationDetail>({
                ...publication,
                groups: [{ name: 'Group 1', usageNotes: '' }],
            } as IPublicationDetail);
            return (
                <PublicationSettingsGroups
                    publication={value}
                    onPublicationChange={(nextPublication) => {
                        seenPublications.push(nextPublication);
                        setValue(nextPublication);
                    }}
                />
            );
        }

        const queryClient = new QueryClient({
            defaultOptions: { queries: { retry: false } },
        });
        render(
            <QueryClientProvider client={queryClient}>
                <ThemeProvider theme={theme}>
                    <Harness />
                </ThemeProvider>
            </QueryClientProvider>
        );

        fireEvent.change(screen.getByDisplayValue('Group 1'), { target: { value: 'Renamed group' } });
        fireEvent.change(screen.getByPlaceholderText('Describe how to work with this dataset.'), {
            target: { value: 'Handle with care' },
        });

        const latestGroup = seenPublications.at(-1)?.groups?.[0];
        expect(latestGroup?.name).toBe('Renamed group');
        expect(latestGroup?.usageNotes).toBe('Handle with care');
    });

    it('tells the parent the new selected group when the selected last group is deleted', () => {
        const onSelectedGroupIndexChange = vi.fn();

        function Harness() {
            const [value, setValue] = useState<IPublicationDetail>({
                ...publication,
                groups: [{ name: 'Group 1' }, { name: 'Group 2' }],
            } as IPublicationDetail);
            const [groupIndex, setGroupIndex] = useState(0);
            return (
                <PublicationSettingsGroups
                    publication={value}
                    onPublicationChange={setValue}
                    selectedGroupIndex={groupIndex}
                    onSelectedGroupIndexChange={(nextIndex) => {
                        onSelectedGroupIndexChange(nextIndex);
                        setGroupIndex(nextIndex);
                    }}
                />
            );
        }

        render(
            <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
                <ThemeProvider theme={theme}>
                    <Harness />
                </ThemeProvider>
            </QueryClientProvider>
        );
        fireEvent.click(screen.getByRole('button', { name: '2 Group 2' }));
        expect(screen.getByDisplayValue('Group 2')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Actions for Group 2' }));
        fireEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
        fireEvent.click(screen.getByRole('button', { name: 'Delete group' }));

        expect(onSelectedGroupIndexChange).toHaveBeenLastCalledWith(0);
        expect(screen.getByDisplayValue('Group 1')).toBeInTheDocument();
    });

    it('shows the last group when the selected index is past the end', () => {
        render(
            <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
                <ThemeProvider theme={theme}>
                    <PublicationSettingsGroups
                        publication={
                            { ...publication, groups: [{ name: 'Group 1' }, { name: 'Group 2' }] } as IPublicationDetail
                        }
                        onPublicationChange={vi.fn()}
                        selectedGroupIndex={5}
                    />
                </ThemeProvider>
            </QueryClientProvider>
        );

        expect(screen.getByDisplayValue('Group 2')).toBeInTheDocument();
    });

    it('does not reset the selected group while an empty publication draft initializes', () => {
        const onSelectedGroupIndexChange = vi.fn();
        renderExternallyNavigatedEditor({
            onSelectedGroupIndexChange,
            publicationValue: { ...publication, groups: [] },
        });

        expect(onSelectedGroupIndexChange).not.toHaveBeenCalled();
    });

    it('shows no group form when the publication has no groups', () => {
        renderEditor(vi.fn(), { ...publication, groups: [] });

        expect(screen.getByText('Add groups to organize your publication into sub-sections.')).toBeInTheDocument();
        expect(screen.queryByPlaceholderText('Describe how to work with this dataset.')).not.toBeInTheDocument();
    });

    it('selects the new last group after the selected last of three groups is deleted', () => {
        renderControlledEditor({
            ...publication,
            groups: [{ name: 'Group 1' }, { name: 'Group 2' }, { name: 'Group 3' }],
        } as IPublicationDetail);
        fireEvent.click(screen.getByRole('button', { name: '3 Group 3' }));

        fireEvent.click(screen.getByRole('button', { name: 'Actions for Group 3' }));
        fireEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
        fireEvent.click(screen.getByRole('button', { name: 'Delete group' }));

        expect(screen.getByDisplayValue('Group 2')).toBeInTheDocument();
        expect(screen.queryByDisplayValue('Group 1')).not.toBeInTheDocument();
    });
});
