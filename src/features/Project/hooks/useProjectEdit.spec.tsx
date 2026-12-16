import { IProject } from '@/domains/project/Project.model';
import { act, renderHook, waitFor } from '@testing-library/react';
import useProjectEdit, { ProjectEditFormApi } from './useProjectEdit';

const mockNavigate = vi.fn();
const mockEnqueueSnackbar = vi.fn();
const mockUpdateProject = vi.fn();

vi.mock('react-router-dom', () => ({
    useNavigate: () => mockNavigate,
}));

vi.mock('notistack', () => ({
    useSnackbar: () => ({ enqueueSnackbar: mockEnqueueSnackbar }),
}));

vi.mock('@/domains/project/useUpdateProjectById', () => ({
    default: () => ({ mutate: mockUpdateProject, isPending: false }),
}));

function buildProject(overrides: Partial<IProject> = {}): IProject {
    return {
        _id: 'project-1',
        user_id: 'owner-1',
        name: 'Test Project',
        desc: 'A test project',
        access: 'private',
        listed: false,
        admins: ['owner-1'],
        members: [],
        guests: [],
        create_date: '2024-01-01T00:00:00.000Z',
        group_id: 99,
        agreements: [],
        stats: {
            datasets: {},
            apps: [],
        },
        ...overrides,
    };
}

async function renderReadyForm(project: IProject | undefined) {
    const hook = renderHook(({ currentProject }) => useProjectEdit(currentProject), {
        initialProps: { currentProject: project },
    });

    if (project) {
        await waitFor(() => {
            expect(hook.result.current).not.toBeNull();
        });
    }

    return hook;
}

function getApi(hook: { result: { current: ProjectEditFormApi | null } }): ProjectEditFormApi {
    if (!hook.result.current) {
        throw new Error('Expected useProjectEdit to be initialized');
    }
    return hook.result.current;
}

describe('useProjectEdit', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('initialization', () => {
        it('returns null when project is undefined', () => {
            const { result } = renderHook(() => useProjectEdit(undefined));
            expect(result.current).toBeNull();
        });

        it('initializes draft from the project', async () => {
            const project = buildProject();
            const hook = await renderReadyForm(project);

            expect(getApi(hook).draft).toEqual(project);
        });

        it('re-initializes draft when project id changes', async () => {
            const hook = await renderReadyForm(buildProject());

            act(() => {
                getApi(hook).updateField('name', 'Edited locally');
            });
            expect(getApi(hook).draft.name).toBe('Edited locally');

            const replacementProject = buildProject({ _id: 'project-2', name: 'Replacement Project' });
            act(() => {
                hook.rerender({ currentProject: replacementProject });
            });

            await waitFor(() => {
                expect(getApi(hook).draft._id).toBe('project-2');
                expect(getApi(hook).draft.name).toBe('Replacement Project');
            });
        });

        it('re-initializes draft when project version changes', async () => {
            const hook = await renderReadyForm(buildProject({ __v: 1 }));

            act(() => {
                getApi(hook).updateField('name', 'Edited locally');
            });
            expect(getApi(hook).draft.name).toBe('Edited locally');
            expect(getApi(hook).isDirty).toBe(true);

            const updatedProject = buildProject({ __v: 2, name: 'Saved Project' });
            act(() => {
                hook.rerender({ currentProject: updatedProject });
            });

            await waitFor(() => {
                expect(getApi(hook).draft.__v).toBe(2);
                expect(getApi(hook).draft.name).toBe('Saved Project');
                expect(getApi(hook).isDirty).toBe(false);
            });
        });

        it('keeps local edits and dirty state when a refetch returns the same id and version', async () => {
            const hook = await renderReadyForm(buildProject({ __v: 1 }));

            act(() => {
                getApi(hook).updateField('name', 'Edited locally');
            });

            act(() => {
                hook.rerender({ currentProject: buildProject({ __v: 1, name: 'Changed on server' }) });
            });

            expect(getApi(hook).draft.name).toBe('Edited locally');
            expect(getApi(hook).isDirty).toBe(true);
        });

        it('resets dirty state when project id changes', async () => {
            const hook = await renderReadyForm(buildProject());

            act(() => {
                getApi(hook).updateField('name', 'Edited locally');
            });
            expect(getApi(hook).isDirty).toBe(true);

            act(() => {
                hook.rerender({ currentProject: buildProject({ _id: 'project-2', name: 'Replacement Project' }) });
            });

            expect(getApi(hook).draft.name).toBe('Replacement Project');
            expect(getApi(hook).isDirty).toBe(false);
        });

        it('keeps the existing draft when project becomes undefined', async () => {
            const hook = await renderReadyForm(buildProject());

            act(() => {
                getApi(hook).updateField('name', 'Edited locally');
            });

            act(() => {
                hook.rerender({ currentProject: undefined });
            });

            expect(getApi(hook).draft.name).toBe('Edited locally');
            expect(getApi(hook).isDirty).toBe(true);
        });

        it('keeps local edits when the same project returns after being undefined', async () => {
            const hook = await renderReadyForm(buildProject({ __v: 1 }));

            act(() => {
                getApi(hook).updateField('name', 'Edited locally');
            });

            act(() => {
                hook.rerender({ currentProject: undefined });
            });
            act(() => {
                hook.rerender({ currentProject: buildProject({ __v: 1, name: 'Changed on server' }) });
            });

            expect(getApi(hook).draft.name).toBe('Edited locally');
            expect(getApi(hook).isDirty).toBe(true);
        });
    });

    describe('field updates', () => {
        it('updateField updates top-level project metadata', async () => {
            const hook = await renderReadyForm(buildProject());

            act(() => {
                getApi(hook).updateField('name', 'Renamed Project');
                getApi(hook).updateField('access', 'public');
                getApi(hook).updateField('listed', true);
            });

            expect(getApi(hook).draft.name).toBe('Renamed Project');
            expect(getApi(hook).draft.access).toBe('public');
            expect(getApi(hook).draft.listed).toBe(true);
        });
    });

    describe('users', () => {
        it('addUser appends a user to the given role', async () => {
            const hook = await renderReadyForm(buildProject());

            act(() => {
                getApi(hook).addUser('members', 'member-1');
                getApi(hook).addUser('guests', 'guest-1');
            });

            expect(getApi(hook).draft.members).toEqual(['member-1']);
            expect(getApi(hook).draft.guests).toEqual(['guest-1']);
        });

        it('addUser does not duplicate an existing user', async () => {
            const hook = await renderReadyForm(buildProject({ members: ['member-1'] }));

            act(() => {
                getApi(hook).addUser('members', 'member-1');
            });

            expect(getApi(hook).draft.members).toEqual(['member-1']);
        });

        it('removeUser removes a user from the given role', async () => {
            const hook = await renderReadyForm(buildProject({ members: ['member-1', 'member-2'] }));

            act(() => {
                getApi(hook).removeUser('members', 'member-1');
            });

            expect(getApi(hook).draft.members).toEqual(['member-2']);
        });

        it('blocks removing the project owner from admins', async () => {
            const hook = await renderReadyForm(buildProject({ admins: ['owner-1', 'admin-2'] }));

            act(() => {
                getApi(hook).removeUser('admins', 'owner-1');
            });

            expect(getApi(hook).draft.admins).toEqual(['owner-1', 'admin-2']);
            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
                variant: 'error',
                message: 'The project owner cannot be removed as an admin',
            });
        });
    });

    describe('agreements', () => {
        it('addAgreement appends an empty agreement by default', async () => {
            const hook = await renderReadyForm(buildProject({ agreements: [{ agreement: 'Existing', _id: 'a1' }] }));

            act(() => {
                getApi(hook).addAgreement();
            });

            expect(getApi(hook).draft.agreements).toEqual([{ agreement: 'Existing', _id: 'a1' }, { agreement: '' }]);
        });

        it('addAgreement accepts initial agreement text', async () => {
            const hook = await renderReadyForm(buildProject());

            act(() => {
                getApi(hook).addAgreement({ agreement: 'Template text' });
            });

            expect(getApi(hook).draft.agreements).toEqual([{ agreement: 'Template text' }]);
        });

        it('updateAgreement merges updates into the agreement at the given index', async () => {
            const hook = await renderReadyForm(buildProject({ agreements: [{ agreement: 'Old', _id: 'a1' }] }));

            act(() => {
                getApi(hook).updateAgreement(0, { agreement: 'Updated' });
            });

            expect(getApi(hook).draft.agreements).toEqual([{ agreement: 'Updated', _id: 'a1' }]);
        });

        it('removeAgreement removes an agreement by index', async () => {
            const hook = await renderReadyForm(
                buildProject({
                    agreements: [
                        { agreement: 'One', _id: 'a1' },
                        { agreement: 'Two', _id: 'a2' },
                    ],
                })
            );

            act(() => {
                getApi(hook).removeAgreement(0);
            });

            expect(getApi(hook).draft.agreements).toEqual([{ agreement: 'Two', _id: 'a2' }]);
        });
    });

    describe('api surface', () => {
        it('exposes isSubmitting from the update mutation', async () => {
            const hook = await renderReadyForm(buildProject());

            expect(getApi(hook).isSubmitting).toBe(false);
        });
    });

    describe('isDirty', () => {
        it('is false when the draft matches the loaded project', async () => {
            const hook = await renderReadyForm(buildProject());

            expect(getApi(hook).isDirty).toBe(false);
        });

        it('becomes true after a field change', async () => {
            const hook = await renderReadyForm(buildProject());

            act(() => {
                getApi(hook).updateField('name', 'Renamed project');
            });

            expect(getApi(hook).isDirty).toBe(true);
        });

        it('becomes true after adding a collaborator', async () => {
            const hook = await renderReadyForm(buildProject());

            act(() => {
                getApi(hook).addUser('members', 'user-2');
            });

            expect(getApi(hook).isDirty).toBe(true);
        });

        it('stays true after a change even if the value is edited again', async () => {
            const hook = await renderReadyForm(buildProject({ name: 'Original' }));

            act(() => {
                getApi(hook).updateField('name', 'Changed');
            });
            expect(getApi(hook).isDirty).toBe(true);

            act(() => {
                getApi(hook).updateField('name', 'Original');
            });
            expect(getApi(hook).isDirty).toBe(true);
        });
    });

    describe('handleCancel', () => {
        it('navigates back to the project overview', async () => {
            const hook = await renderReadyForm(buildProject());

            act(() => {
                getApi(hook).handleCancel();
            });

            expect(mockNavigate).toHaveBeenCalledWith('/projects/project-1');
        });
    });

    describe('handleSubmit', () => {
        it('rejects an empty project name', async () => {
            const hook = await renderReadyForm(buildProject({ name: '   ' }));

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
                variant: 'error',
                message: 'Please enter a project name',
            });
            expect(mockUpdateProject).not.toHaveBeenCalled();
        });

        it('rejects when there are no admins', async () => {
            const hook = await renderReadyForm(buildProject({ admins: [] }));

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
                variant: 'error',
                message: 'Please keep at least one project admin',
            });
            expect(mockUpdateProject).not.toHaveBeenCalled();
        });

        it('submits a trimmed draft to the update mutation', async () => {
            const hook = await renderReadyForm(buildProject({ name: '  Trimmed Name  ' }));

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockUpdateProject).toHaveBeenCalledWith(
                expect.objectContaining({
                    _id: 'project-1',
                    name: 'Trimmed Name',
                    admins: ['owner-1'],
                }),
                expect.any(Object)
            );
        });

        it('shows success feedback after a successful update', async () => {
            const hook = await renderReadyForm(buildProject());
            mockUpdateProject.mockImplementation((_project, options) => {
                options.onSuccess();
            });

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
                variant: 'success',
                message: 'Project updated successfully',
            });
            expect(mockNavigate).not.toHaveBeenCalled();
        });

        it('shows an error snackbar when the update fails', async () => {
            const hook = await renderReadyForm(buildProject());
            mockUpdateProject.mockImplementation((_project, options) => {
                options.onError();
            });

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
                variant: 'error',
                message: 'There was an error updating this project',
            });
            expect(mockNavigate).not.toHaveBeenCalled();
        });
    });
});
