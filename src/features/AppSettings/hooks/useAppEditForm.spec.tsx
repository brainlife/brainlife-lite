import { convertAppToEditDraft, createNewAppEditDraft } from '@/domains/app/AppEditDraft.helpers';
import useAppEdit, { AppEditApi } from '@/features/AppSettings/hooks/useAppEdit';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { IApp } from '@/domains/app/App.model';
import { act, renderHook, waitFor } from '@testing-library/react';

const mockNavigate = vi.fn();
const mockEnqueueSnackbar = vi.fn();
const mockUpdateApp = vi.fn();

vi.mock('react-router-dom', () => ({
    useNavigate: () => mockNavigate,
}));

vi.mock('notistack', () => ({
    useSnackbar: () => ({ enqueueSnackbar: mockEnqueueSnackbar }),
}));

vi.mock('@/app/AuthContext', () => ({
    useAuth: () => ({ auth: { payload: { sub: 'user-1' } } }),
}));

vi.mock('@/domains/app/useUpdateAppById', () => ({
    default: () => ({ mutate: mockUpdateApp, isPending: false }),
}));

const t1Datatype: IDataType = {
    _id: 'datatype-t1',
    name: 't1',
    files: [
        { id: 't1w', required: true },
        { id: 't2w', required: false },
    ],
};

vi.mock('@tanstack/react-query', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@tanstack/react-query')>();
    return {
        ...actual,
        useQuery: () => ({
            data: new Map([['datatype-t1', { datatype: t1Datatype, datatypeTags: [] }]]),
        }),
    };
});

function buildSampleApp(overrides: Partial<IApp> = {}): IApp {
    return {
        _id: 'app-1',
        name: 'Test App',
        desc: 'A test app',
        github: 'org/repo',
        admins: ['admin-a'],
        projects: ['project-1'],
        inputs: [
            {
                id: 'input1',
                datatype: 'datatype-t1',
                datatype_tags: [],
                optional: false,
                multi: false,
            },
        ],
        outputs: [
            {
                id: 'output1',
                datatype: 'datatype-t1',
                datatype_tags: ['derived'],
                files: { 'out.nii.gz': 'path/to/file' },
                archive: true,
                datatype_tags_pass: 'input1',
            },
        ],
        config: {
            input_file_1: {
                type: 'input',
                file_id: 't1w',
                input_id: 'input1',
            },
            threads: {
                type: 'number',
                placeholder: 'Threads',
                _order: 1,
                default: 4,
            },
            verbose: {
                type: 'boolean',
                _order: 2,
                default: false,
            },
        },
        ...overrides,
    };
}

async function renderReadyForm(app: IApp | undefined) {
    const hook = renderHook(({ currentApp }) => useAppEdit(currentApp), {
        initialProps: { currentApp: app },
    });

    if (app) {
        await waitFor(() => {
            expect(hook.result.current).not.toBeNull();
        });
    }

    return hook;
}

function getApi(hook: { result: { current: AppEditApi | null } }): AppEditApi {
    if (!hook.result.current) {
        throw new Error('Expected useAppEdit to be initialized');
    }
    return hook.result.current;
}

describe('useAppEdit', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('initialization', () => {
        it('returns null when app is undefined', () => {
            const { result } = renderHook(() => useAppEdit(undefined));
            expect(result.current).toBeNull();
        });

        it('initializes a new app draft when isNew is true', async () => {
            const hook = renderHook(() => useAppEdit(undefined, { isNew: true }));

            await waitFor(() => {
                expect(hook.result.current).not.toBeNull();
            });

            expect(getApi(hook).draft.app._id).toMatch(
                /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
            );
            expect(getApi(hook).draft.app).toMatchObject({
                name: '',
                github: '',
                admins: [],
            });
            expect(getApi(hook).draft.inputs).toEqual([]);
            expect(getApi(hook).draft.outputs).toEqual([]);
            expect(getApi(hook).draft.configParams).toEqual([]);
        });

        it('initializes draft from app via convertAppToEditDraft', async () => {
            const app = buildSampleApp();
            const hook = await renderReadyForm(app);
            const expectedDraft = convertAppToEditDraft(app);

            expect(getApi(hook).draft).toEqual(expectedDraft);
        });

        it('starts clean and becomes dirty after a change', async () => {
            const hook = await renderReadyForm(buildSampleApp());

            expect(getApi(hook).isDirty).toBe(false);

            act(() => {
                getApi(hook).updateAppField('name', 'Renamed app');
            });

            expect(getApi(hook).isDirty).toBe(true);
        });

        it('keeps the existing draft when app becomes undefined', async () => {
            const hook = await renderReadyForm(buildSampleApp());

            act(() => {
                getApi(hook).updateAppField('name', 'Edited locally');
            });

            act(() => {
                hook.rerender({ currentApp: undefined });
            });

            expect(getApi(hook).draft.app.name).toBe('Edited locally');
            expect(getApi(hook).isDirty).toBe(true);
        });

        it('keeps local edits when the same app returns after being undefined', async () => {
            const hook = await renderReadyForm(buildSampleApp());

            act(() => {
                getApi(hook).updateAppField('name', 'Edited locally');
            });

            act(() => {
                hook.rerender({ currentApp: undefined });
            });
            act(() => {
                hook.rerender({ currentApp: buildSampleApp({ name: 'Changed on server' }) });
            });

            expect(getApi(hook).draft.app.name).toBe('Edited locally');
            expect(getApi(hook).isDirty).toBe(true);
        });

        it('re-initializes draft when app id changes', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            const editedName = 'Edited locally';

            act(() => {
                getApi(hook).updateAppField('name', editedName);
            });
            expect(getApi(hook).draft.app.name).toBe(editedName);

            const replacementApp = buildSampleApp({ _id: 'app-2', name: 'Replacement App' });
            act(() => {
                hook.rerender({ currentApp: replacementApp });
            });

            await waitFor(() => {
                expect(getApi(hook).draft.app._id).toBe('app-2');
                expect(getApi(hook).draft.app.name).toBe('Replacement App');
            });
        });

        it('resets dirty state when app id changes', async () => {
            const hook = await renderReadyForm(buildSampleApp());

            act(() => {
                getApi(hook).updateAppField('name', 'Edited locally');
            });
            expect(getApi(hook).isDirty).toBe(true);

            act(() => {
                hook.rerender({ currentApp: buildSampleApp({ _id: 'app-2', name: 'Replacement App' }) });
            });

            expect(getApi(hook).draft.app.name).toBe('Replacement App');
            expect(getApi(hook).isDirty).toBe(false);
        });

        it('keeps local edits and dirty state when a refetch returns the same id', async () => {
            const hook = await renderReadyForm(buildSampleApp());

            act(() => {
                getApi(hook).updateAppField('name', 'Edited locally');
            });

            act(() => {
                hook.rerender({ currentApp: buildSampleApp({ name: 'Changed on server' }) });
            });

            expect(getApi(hook).draft.app.name).toBe('Edited locally');
            expect(getApi(hook).isDirty).toBe(true);
        });

        it('keeps local edits when a refetch of the same id has a different version', async () => {
            const hook = await renderReadyForm(buildSampleApp({ __v: 1 }));

            act(() => {
                getApi(hook).updateAppField('name', 'Edited locally');
            });

            act(() => {
                hook.rerender({ currentApp: buildSampleApp({ __v: 2, name: 'Saved App' }) });
            });

            expect(getApi(hook).draft.app.name).toBe('Edited locally');
            expect(getApi(hook).isDirty).toBe(true);
        });

        it('switches to a fresh new-app draft when isNew becomes true', async () => {
            const hook = renderHook(({ currentApp, isNew }) => useAppEdit(currentApp, { isNew }), {
                initialProps: { currentApp: buildSampleApp() as IApp | undefined, isNew: false },
            });
            await waitFor(() => {
                expect(hook.result.current).not.toBeNull();
            });

            act(() => {
                getApi(hook).updateAppField('name', 'Edited locally');
            });
            expect(getApi(hook).isDirty).toBe(true);

            act(() => {
                hook.rerender({ currentApp: undefined, isNew: true });
            });

            expect(getApi(hook).draft.app).toMatchObject({ name: '', github: '', admins: [] });
            expect(getApi(hook).draft.app._id).not.toBe('app-1');
            expect(getApi(hook).isDirty).toBe(false);
        });

        it('starts a fresh new-app draft when isNew becomes true even though an app is passed', async () => {
            const app = buildSampleApp();
            const hook = renderHook(({ isNew }) => useAppEdit(app, { isNew }), { initialProps: { isNew: false } });
            await waitFor(() => {
                expect(hook.result.current).not.toBeNull();
            });
            expect(getApi(hook).draft.app._id).toBe('app-1');

            act(() => {
                hook.rerender({ isNew: true });
            });

            expect(getApi(hook).draft.app).toMatchObject({ name: '', github: '', admins: [] });
            expect(getApi(hook).draft.app._id).not.toBe('app-1');
        });
    });

    describe('app fields', () => {
        it('updateAppField updates top-level app metadata', async () => {
            const hook = await renderReadyForm(buildSampleApp());

            act(() => {
                getApi(hook).updateAppField('name', 'Renamed App');
                getApi(hook).updateAppField('desc', 'Updated description');
            });

            expect(getApi(hook).draft.app.name).toBe('Renamed App');
            expect(getApi(hook).draft.app.desc).toBe('Updated description');
        });

        it('updateAppField sets and clears deprecated_by as an app id', async () => {
            const hook = await renderReadyForm(buildSampleApp());

            act(() => {
                getApi(hook).updateAppField('deprecated_by', 'replacement-app');
            });
            expect(getApi(hook).draft.app.deprecated_by).toBe('replacement-app');

            act(() => {
                getApi(hook).updateAppField('deprecated_by', undefined);
            });
            expect(getApi(hook).draft.app.deprecated_by).toBeUndefined();
        });

        it('addMaintainer deduplicates admins', async () => {
            const hook = await renderReadyForm(buildSampleApp());

            act(() => {
                getApi(hook).addMaintainer('admin-b');
                getApi(hook).addMaintainer('admin-b');
            });

            expect(getApi(hook).draft.app.admins).toEqual(['admin-a', 'admin-b']);
        });

        it('removeMaintainer removes a maintainer', async () => {
            const hook = await renderReadyForm(buildSampleApp());

            act(() => {
                getApi(hook).removeMaintainer('admin-a');
            });

            expect(getApi(hook).draft.app.admins).toEqual([]);
        });

        it('setProjects updates app.projects', async () => {
            const hook = await renderReadyForm(buildSampleApp());

            act(() => {
                getApi(hook).setProjects(['project-2', 'project-3']);
            });

            expect(getApi(hook).draft.app.projects).toEqual(['project-2', 'project-3']);
        });
    });

    describe('config params', () => {
        it('addConfigParam appends a typed default param after existing params', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            const initialCount = getApi(hook).draft.configParams.length;

            act(() => {
                getApi(hook).addConfigParam('boolean');
            });

            const configParams = getApi(hook).draft.configParams;
            expect(configParams).toHaveLength(initialCount + 1);
            const addedParam = configParams[configParams.length - 1];
            expect(addedParam.type).toBe('boolean');
            expect(addedParam.default).toBe(false);
            expect(addedParam._order).toBeGreaterThan(configParams[0]._order || 0);
        });

        it('updateConfigParam merges updates into the matching param', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            const threadsParam = getApi(hook).draft.configParams.find((param) => param.id === 'threads');
            if (!threadsParam) throw new Error('Expected threads config param');

            act(() => {
                getApi(hook).updateConfigParam(threadsParam.pid, {
                    placeholder: 'CPU threads',
                    default: 8,
                });
            });

            const updatedParam = getApi(hook).draft.configParams.find((param) => param.pid === threadsParam.pid);
            expect(updatedParam?.placeholder).toBe('CPU threads');
            expect(updatedParam?.default).toBe(8);
        });

        it('removeConfigParam removes the param by pid', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            const verboseParam = getApi(hook).draft.configParams.find((param) => param.id === 'verbose');
            if (!verboseParam) throw new Error('Expected verbose config param');

            act(() => {
                getApi(hook).removeConfigParam(verboseParam.pid);
            });

            expect(getApi(hook).draft.configParams.map((param) => param.id)).toEqual(['threads']);
        });

        it('moveConfigParamUp swaps order with the previous param', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            const verboseParam = getApi(hook).draft.configParams.find((param) => param.id === 'verbose');
            if (!verboseParam) throw new Error('Expected verbose config param');

            act(() => {
                getApi(hook).moveConfigParamUp(verboseParam.pid);
            });

            expect(getApi(hook).draft.configParams.map((param) => param.id)).toEqual(['verbose', 'threads']);
        });

        it('moveConfigParamUp is a no-op for the first param', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            const threadsParam = getApi(hook).draft.configParams.find((param) => param.id === 'threads');
            if (!threadsParam) throw new Error('Expected threads config param');
            const before = getApi(hook).draft.configParams.map((param) => param.id);

            act(() => {
                getApi(hook).moveConfigParamUp(threadsParam.pid);
            });

            expect(getApi(hook).draft.configParams.map((param) => param.id)).toEqual(before);
        });

        it('moveConfigParamDown swaps order with the next param', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            const threadsParam = getApi(hook).draft.configParams.find((param) => param.id === 'threads');
            if (!threadsParam) throw new Error('Expected threads config param');

            act(() => {
                getApi(hook).moveConfigParamDown(threadsParam.pid);
            });

            expect(getApi(hook).draft.configParams.map((param) => param.id)).toEqual(['verbose', 'threads']);
        });

        it('moveConfigParamDown is a no-op for the last param', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            const verboseParam = getApi(hook).draft.configParams.find((param) => param.id === 'verbose');
            if (!verboseParam) throw new Error('Expected verbose config param');
            const before = getApi(hook).draft.configParams.map((param) => param.id);

            act(() => {
                getApi(hook).moveConfigParamDown(verboseParam.pid);
            });

            expect(getApi(hook).draft.configParams.map((param) => param.id)).toEqual(before);
        });
    });

    describe('inputs', () => {
        it('addInput gives each new input an unused pid after another draft was built', async () => {
            const hook = await renderReadyForm(buildSampleApp());

            createNewAppEditDraft();
            act(() => {
                getApi(hook).addInput();
                getApi(hook).addInput();
                getApi(hook).addInput();
            });

            const inputPids = getApi(hook).draft.inputs.map((input) => input.pid);
            expect(inputPids).toHaveLength(4);
            expect(new Set(inputPids).size).toBe(4);
        });

        it('addInput appends a default input', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            const initialCount = getApi(hook).draft.inputs.length;

            act(() => {
                getApi(hook).addInput();
            });

            const inputs = getApi(hook).draft.inputs;
            expect(inputs).toHaveLength(initialCount + 1);
            expect(inputs[inputs.length - 1]).toMatchObject({
                id: '',
                datatype: undefined,
                datatype_tags: [],
                optional: false,
                multi: false,
                files: [],
            });
        });

        it('updateInput merges updates into the matching input', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            const input = getApi(hook).draft.inputs[0];

            act(() => {
                getApi(hook).updateInput(input.pid, { id: 'renamed-input', optional: true });
            });

            expect(getApi(hook).draft.inputs[0]).toMatchObject({
                pid: input.pid,
                id: 'renamed-input',
                optional: true,
            });
        });

        it('removeInput removes the input by pid', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            const input = getApi(hook).draft.inputs[0];

            act(() => {
                getApi(hook).removeInput(input.pid);
            });

            expect(getApi(hook).draft.inputs).toHaveLength(0);
        });

        it('swapInputs exchanges two inputs in the list', async () => {
            const hook = await renderReadyForm(buildSampleApp());

            act(() => {
                getApi(hook).addInput();
            });
            act(() => {
                getApi(hook).updateInput(getApi(hook).draft.inputs[1].pid, { id: 'input2' });
            });

            const [firstInput, secondInput] = getApi(hook).draft.inputs;
            act(() => {
                getApi(hook).swapInputs(firstInput.pid, secondInput.pid);
            });

            expect(getApi(hook).draft.inputs.map((input) => input.id)).toEqual(['input2', 'input1']);
        });

        it('swapInputs is a no-op when a pid is missing', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            const input = getApi(hook).draft.inputs[0];
            const before = getApi(hook).draft.inputs;

            act(() => {
                getApi(hook).swapInputs(input.pid, 9999);
            });

            expect(getApi(hook).draft.inputs).toEqual(before);
        });

        it('setInputDatatype with a datatype object rebuilds files and clears tags', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            const input = getApi(hook).draft.inputs[0];

            act(() => {
                getApi(hook).updateInput(input.pid, { datatype_tags: ['keep-me'] });
                getApi(hook).setInputDatatype(input.pid, t1Datatype);
            });

            expect(getApi(hook).draft.inputs[0]).toMatchObject({
                datatype: t1Datatype,
                datatype_tags: [],
                files: [
                    { id: 't1w', file_id: 't1w' },
                    { id: 't2w', file_id: 't2w' },
                ],
            });
        });

        it('setInputDatatype with null clears datatype and files', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            const input = getApi(hook).draft.inputs[0];

            act(() => {
                getApi(hook).setInputDatatype(input.pid, null);
            });

            expect(getApi(hook).draft.inputs[0]).toMatchObject({
                datatype: undefined,
                files: [],
                datatype_tags: [],
            });
        });

        it('addInputFile appends a file mapping', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            const input = getApi(hook).draft.inputs[0];

            act(() => {
                getApi(hook).addInputFile(input.pid, 'new_file');
            });

            expect(getApi(hook).draft.inputs[0].files).toEqual([
                { id: 'input_file_1', file_id: 't1w' },
                { id: 'new_file', file_id: 'new_file' },
            ]);
        });

        it('removeInputFile removes a file mapping by index', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            const input = getApi(hook).draft.inputs[0];

            act(() => {
                getApi(hook).removeInputFile(input.pid, 0);
            });

            expect(getApi(hook).draft.inputs[0].files).toEqual([]);
        });

        it('updateInputFile merges updates into the file at the given index', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            const input = getApi(hook).draft.inputs[0];

            act(() => {
                getApi(hook).updateInputFile(input.pid, 0, { file_id: 'updated-file-id' });
            });

            expect(getApi(hook).draft.inputs[0].files[0]).toEqual({
                id: 'input_file_1',
                file_id: 'updated-file-id',
            });
        });
    });

    describe('outputs', () => {
        it('addOutput appends a default output', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            const initialCount = getApi(hook).draft.outputs.length;

            act(() => {
                getApi(hook).addOutput();
            });

            const outputs = getApi(hook).draft.outputs;
            expect(outputs).toHaveLength(initialCount + 1);
            expect(outputs[outputs.length - 1]).toMatchObject({
                id: '',
                datatype: undefined,
                datatype_tags: [],
                datatype_tags_pass: null,
                archive: true,
            });
        });

        it('updateOutput merges updates into the matching output', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            const output = getApi(hook).draft.outputs[0];

            act(() => {
                getApi(hook).updateOutput(output.pid, { id: 'renamed-output', archive: false });
            });

            expect(getApi(hook).draft.outputs[0]).toMatchObject({
                pid: output.pid,
                id: 'renamed-output',
                archive: false,
            });
        });

        it('removeOutput removes the output by pid', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            const output = getApi(hook).draft.outputs[0];

            act(() => {
                getApi(hook).removeOutput(output.pid);
            });

            expect(getApi(hook).draft.outputs).toHaveLength(0);
        });

        it('swapOutputs exchanges two outputs in the list', async () => {
            const hook = await renderReadyForm(buildSampleApp());

            act(() => {
                getApi(hook).addOutput();
            });
            act(() => {
                getApi(hook).updateOutput(getApi(hook).draft.outputs[1].pid, { id: 'output2' });
            });

            const [firstOutput, secondOutput] = getApi(hook).draft.outputs;
            act(() => {
                getApi(hook).swapOutputs(firstOutput.pid, secondOutput.pid);
            });

            expect(getApi(hook).draft.outputs.map((output) => output.id)).toEqual(['output2', 'output1']);
        });

        it('swapOutputs is a no-op when a pid is missing', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            const output = getApi(hook).draft.outputs[0];
            const before = getApi(hook).draft.outputs;

            act(() => {
                getApi(hook).swapOutputs(output.pid, 9999);
            });

            expect(getApi(hook).draft.outputs).toEqual(before);
        });
    });

    describe('handleCancel', () => {
        it('navigates back one step', async () => {
            const hook = await renderReadyForm(buildSampleApp());

            act(() => {
                getApi(hook).handleCancel();
            });

            expect(mockNavigate).toHaveBeenCalledWith(-1);
        });
    });

    describe('handleSubmit', () => {
        it('rejects an empty app name', async () => {
            const hook = await renderReadyForm(buildSampleApp({ name: '   ' }));

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
                variant: 'error',
                message: 'please specify app name',
            });
            expect(mockUpdateApp).not.toHaveBeenCalled();
        });

        it('submits a serialized draft to the update mutation', async () => {
            const hook = await renderReadyForm(buildSampleApp());

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockUpdateApp).toHaveBeenCalledWith(
                expect.objectContaining({
                    _id: 'app-1',
                    name: 'Test App',
                    github: 'org/repo',
                }),
                expect.any(Object)
            );
        });

        it('shows success feedback and clears dirty after a successful update', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            act(() => {
                getApi(hook).updateAppField('name', 'Edited App');
            });
            expect(getApi(hook).isDirty).toBe(true);

            mockUpdateApp.mockImplementation((_app, options) => {
                options.onSuccess();
            });

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
                variant: 'success',
                message: 'App updated successfully',
            });
            expect(getApi(hook).isDirty).toBe(false);
            expect(mockNavigate).not.toHaveBeenCalled();
        });

        it('shows an error snackbar when the update fails', async () => {
            const hook = await renderReadyForm(buildSampleApp());
            mockUpdateApp.mockImplementation((_app, options) => {
                options.onError();
            });

            act(() => {
                getApi(hook).handleSubmit();
            });

            expect(mockEnqueueSnackbar).toHaveBeenCalledWith({
                variant: 'error',
                message: 'There was an error updating this app',
            });
        });
    });
});
