import { IApp } from '@/domains/app/App.model';
import { IInstance } from '@/domains/instance/Instance.model';
import type { ProcessGraphDataNode } from '@/domains/instance/ProcessGraph.model';
import { getAppNodeId } from '@/domains/instance/useProcessEditorGraph.defs';
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProcessEditorAddAppStep } from './ProcessEditorAddAppModal.types';
import useProcessEditorAddAppWizard from './useProcessEditorAddAppWizard';

const { enqueueSnackbar, mutate, routeParams, buildCreateAppTask } = vi.hoisted(() => ({
    enqueueSnackbar: vi.fn(),
    mutate: vi.fn(),
    routeParams: { projectId: 'project-1' as string | undefined },
    buildCreateAppTask: vi.fn(),
}));

vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar }) }));
vi.mock('react-router-dom', () => ({ useParams: () => routeParams }));
vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@tanstack/react-query')>()),
    useQuery: () => ({ data: { _id: 'project-1' } }),
}));
vi.mock('@/domains/task/useCreateTask', () => ({ default: () => ({ mutate, isPending: false }) }));
vi.mock('./ProcessEditorAddAppModal.helpers.build', () => ({ buildCreateAppTask }));

const compatibleNode = (id: string) => ({ id, datatypeId: 'dt', datatypeTags: [] }) as unknown as ProcessGraphDataNode;

function buildInput(id: string, overrides: Record<string, unknown> = {}) {
    return { id, datatype: 'dt', datatype_tags: [], optional: false, multi: false, ...overrides };
}

function buildApp(inputs: ReturnType<typeof buildInput>[]): IApp {
    return { _id: 'app-1', name: 'My app', inputs, outputs: [], config: {} } as unknown as IApp;
}

function setup(
    instance: Partial<IInstance> = { _id: 'instance-1', desc: 'Desc', name: 'Name' },
    dataNodes = [] as ProcessGraphDataNode[]
) {
    const onClose = vi.fn();
    const onAdded = vi.fn();
    const hook = renderHook(() =>
        useProcessEditorAddAppWizard({
            onClose,
            onAdded,
            instance: instance as IInstance,
            dataNodes,
            tasksById: new Map(),
        })
    );
    return { ...hook, onClose, onAdded };
}

type Setup = ReturnType<typeof setup>;

function advanceToLastStep(wizard: Setup, app: IApp) {
    act(() => wizard.result.current.handleAppSelected(app));
    act(() => wizard.result.current.handleNext());
    act(() => wizard.result.current.handleNext());
    expect(wizard.result.current.currentStep).toBe(ProcessEditorAddAppStep.CONFIGURE_OUTPUTS);
}

beforeEach(() => {
    enqueueSnackbar.mockReset();
    mutate.mockReset();
    buildCreateAppTask.mockReset().mockReturnValue({ type: 'task' });
    routeParams.projectId = 'project-1';
});

describe('useProcessEditorAddAppWizard', () => {
    describe('initial outputs config', () => {
        it('does not archive and describes the archive with the instance description', () => {
            expect(setup().result.current.outputsConfig).toEqual({
                archive: false,
                archiveDesc: 'Desc',
                annotations: [],
            });
        });

        it('falls back to the instance name, then to Process', () => {
            expect(setup({ _id: 'i', name: 'Name' }).result.current.outputsConfig.archiveDesc).toBe('Name');
            expect(setup({ _id: 'i' }).result.current.outputsConfig.archiveDesc).toBe('Process');
        });
    });

    describe('handleAppSelected', () => {
        it('preselects a compatible node only for a single, non-multi input with one match', () => {
            const dataNodes = [compatibleNode('n1')];
            const twoNodes = [compatibleNode('n1'), compatibleNode('n2')];
            const single = setup(undefined, dataNodes);
            act(() =>
                single.result.current.handleAppSelected(
                    buildApp([buildInput('single'), buildInput('many', { multi: true })])
                )
            );
            expect(single.result.current.inputsConfig.map((config) => config.selectedData)).toEqual([
                [dataNodes[0]],
                [],
            ]);
            expect(single.result.current.currentStep).toBe(ProcessEditorAddAppStep.CONFIGURE_SETTINGS);

            const ambiguous = setup(undefined, twoNodes);
            act(() => ambiguous.result.current.handleAppSelected(buildApp([buildInput('single')])));
            expect(ambiguous.result.current.inputsConfig[0].selectedData).toEqual([]);
        });
    });

    describe('navigation', () => {
        it('moves back one step and stays on the first step', () => {
            const wizard = setup();
            act(() => wizard.result.current.handleBack());
            expect(wizard.result.current.currentStep).toBe(ProcessEditorAddAppStep.SELECT_APP);

            act(() => wizard.result.current.handleAppSelected(buildApp([buildInput('a', { optional: true })])));
            act(() => wizard.result.current.handleNext());
            expect(wizard.result.current.currentStep).toBe(ProcessEditorAddAppStep.SELECT_INPUTS);
            act(() => wizard.result.current.handleBack());
            expect(wizard.result.current.currentStep).toBe(ProcessEditorAddAppStep.CONFIGURE_SETTINGS);
            act(() => wizard.result.current.handleBack());
            expect(wizard.result.current.currentStep).toBe(ProcessEditorAddAppStep.SELECT_APP);
        });

        it('advances without a warning when the step has no errors', () => {
            const wizard = setup();
            act(() => wizard.result.current.handleAppSelected(buildApp([buildInput('a', { optional: true })])));
            act(() => wizard.result.current.handleNext());
            expect(wizard.result.current.currentStep).toBe(ProcessEditorAddAppStep.SELECT_INPUTS);
            expect(wizard.result.current.errors).toEqual({});
            expect(enqueueSnackbar).not.toHaveBeenCalled();
        });

        it('warns and stays when a required input has no data', () => {
            const wizard = setup();
            act(() => wizard.result.current.handleAppSelected(buildApp([buildInput('a')])));
            act(() => wizard.result.current.handleNext());
            act(() => wizard.result.current.handleNext());
            expect(wizard.result.current.currentStep).toBe(ProcessEditorAddAppStep.SELECT_INPUTS);
            expect(wizard.result.current.errors.inputsConfig).toEqual(['This is required']);
            expect(enqueueSnackbar).toHaveBeenCalledWith(expect.stringContaining('There are some errors'), {
                variant: 'warning',
            });
        });

        it('sets the input errors when the inputs change', () => {
            const wizard = setup();
            const inputsConfig = [{ input: buildInput('a'), selectedData: [] }] as never;
            act(() => wizard.result.current.handleInputsConfigChange(inputsConfig));
            expect(wizard.result.current.errors).toEqual({ inputsConfig: ['This is required'] });
            expect(wizard.result.current.inputsConfig).toBe(inputsConfig);
        });
    });

    describe('submitting', () => {
        const app = buildApp([buildInput('a', { optional: true })]);

        it('submits on the last step instead of advancing past it', () => {
            const wizard = setup();
            advanceToLastStep(wizard, app);
            act(() => wizard.result.current.handleNext());
            expect(mutate).toHaveBeenCalledTimes(1);
            expect(mutate).toHaveBeenCalledWith({ type: 'task' }, expect.any(Object));
            expect(wizard.result.current.currentStep).toBe(ProcessEditorAddAppStep.CONFIGURE_OUTPUTS);
        });

        it('closes, resets and reports the new node after a successful submit', () => {
            const wizard = setup();
            advanceToLastStep(wizard, app);
            act(() => wizard.result.current.handleNext());
            act(() => {
                mutate.mock.calls[0][1].onSuccess({ task: { _id: 'task-9' } });
            });
            expect(wizard.onClose).toHaveBeenCalledTimes(1);
            expect(wizard.onAdded).toHaveBeenCalledWith('instance-1', { id: getAppNodeId('task-9') });
            expect(wizard.result.current.currentStep).toBe(ProcessEditorAddAppStep.SELECT_APP);
            expect(wizard.result.current.selectedApp).toBeUndefined();
        });

        it('shows an error snackbar when the task cannot be created', () => {
            const wizard = setup();
            advanceToLastStep(wizard, app);
            act(() => wizard.result.current.handleNext());
            act(() => {
                mutate.mock.calls[0][1].onError(new Error('boom'));
            });
            expect(enqueueSnackbar).toHaveBeenCalledWith(expect.objectContaining({ variant: 'error' }));
            expect(wizard.onClose).not.toHaveBeenCalled();
        });

        it('does nothing without a project id', () => {
            routeParams.projectId = undefined;
            const wizard = setup();
            advanceToLastStep(wizard, app);
            act(() => wizard.result.current.handleNext());
            expect(mutate).not.toHaveBeenCalled();
        });

        it('does nothing when the instance has no id', () => {
            const wizard = setup({ desc: 'Desc' });
            advanceToLastStep(wizard, app);
            act(() => wizard.result.current.handleNext());
            expect(mutate).not.toHaveBeenCalled();
        });
    });
});
