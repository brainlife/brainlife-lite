import {
    buildInputFilesFromDatatype,
    convertAppToEditDraft,
    createDefaultConfigParam,
    createDefaultInput,
    createDefaultOutput,
    createNewAppEditDraft,
    getNextPid,
    serializeEditDraft,
    sortConfigParamsByOrder,
    validateEditDraft,
} from '@/features/Apps/AppSettings.helpers';
import { IAppEditConfigParam, IAppEditDraft, IAppEditInput, IAppEditOutput } from '@/features/Apps/AppSettings.types';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import useUpdateAppById from '@/hooks/useUpdateAppById';
import { IApp, IDataType } from '@/models/App.model';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export type AppEditApi = {
    draft: IAppEditDraft;
    updateAppField: <K extends keyof IApp>(field: K, value: IApp[K]) => void;
    addMaintainer: (userSub: string) => void;
    removeMaintainer: (userSub: string) => void;
    setProjects: (projectIds: string[]) => void;
    addConfigParam: (type: IAppEditConfigParam['type']) => void;
    updateConfigParam: (pid: number, updates: Partial<IAppEditConfigParam>) => void;
    removeConfigParam: (pid: number) => void;
    moveConfigParamUp: (pid: number) => void;
    moveConfigParamDown: (pid: number) => void;
    addInput: () => void;
    updateInput: (pid: number, updates: Partial<IAppEditInput>) => void;
    removeInput: (pid: number) => void;
    swapInputs: (firstPid: number, secondPid: number) => void;
    setInputDatatype: (pid: number, datatype: IDataType | null) => void;
    addInputFile: (inputPid: number, fileId?: string) => void;
    removeInputFile: (inputPid: number, fileIndex: number) => void;
    updateInputFile: (inputPid: number, fileIndex: number, updates: Partial<IAppEditInput['files'][number]>) => void;
    addOutput: () => void;
    updateOutput: (pid: number, updates: Partial<IAppEditOutput>) => void;
    removeOutput: (pid: number) => void;
    swapOutputs: (firstPid: number, secondPid: number) => void;
    handleCancel: () => void;
    handleSubmit: () => void;
    isSubmitting: boolean;
    isDirty: boolean;
};

type UseAppEditOptions = {
    isNew?: boolean;
};

function useAppEdit(app: IApp | undefined, options?: UseAppEditOptions): AppEditApi | null {
    const isNew = options?.isNew ?? false;
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { data: datatypesMap } = useQuery(datatypeQueries.datatypeMap());
    const { mutate: updateApp, isPending: isSubmitting } = useUpdateAppById();
    const [draft, setDraft] = useState<IAppEditDraft | null>(() => {
        if (isNew) return createNewAppEditDraft();
        return app ? convertAppToEditDraft(app) : null;
    });
    const [isDirty, setIsDirty] = useState(false);

    // Reset the draft only when the app id or isNew changes, not on refetch (which keeps local edits).
    // While editing, an undefined app keeps the last key so the same app coming back keeps the draft.
    const draftKey = `${isNew}:${app?._id ?? ''}`;
    const [syncedDraftKey, setSyncedDraftKey] = useState(draftKey);
    if ((isNew || app) && draftKey !== syncedDraftKey) {
        setSyncedDraftKey(draftKey);
        setDraft(app && !isNew ? convertAppToEditDraft(app) : createNewAppEditDraft());
        setIsDirty(false);
    }

    const updateDraft = useCallback((updater: (current: IAppEditDraft) => IAppEditDraft) => {
        setIsDirty(true);
        setDraft((current) => (current ? updater(current) : current));
    }, []);

    const updateAppField = useCallback<AppEditApi['updateAppField']>(
        (field, value) => {
            updateDraft((current) => ({
                ...current,
                app: { ...current.app, [field]: value },
            }));
        },
        [updateDraft]
    );

    const addMaintainer = useCallback(
        (userSub: string) => {
            updateDraft((current) => {
                const admins = new Set(current.app.admins || []);
                admins.add(userSub);
                return { ...current, app: { ...current.app, admins: Array.from(admins) } };
            });
        },
        [updateDraft]
    );

    const removeMaintainer = useCallback(
        (userSub: string) => {
            updateDraft((current) => ({
                ...current,
                app: {
                    ...current.app,
                    admins: (current.app.admins || []).filter((adminId) => adminId !== userSub),
                },
            }));
        },
        [updateDraft]
    );

    const setProjects = useCallback(
        (projectIds: string[]) => {
            updateAppField('projects', projectIds);
        },
        [updateAppField]
    );

    const addConfigParam = useCallback(
        (type: IAppEditConfigParam['type']) => {
            updateDraft((current) => {
                const configParams = [...current.configParams];
                const maxOrder = configParams.reduce((max, param) => Math.max(max, param._order || 0), 1);
                configParams.push(createDefaultConfigParam(type, maxOrder, getNextPid(current)));
                sortConfigParamsByOrder(configParams);
                return { ...current, configParams };
            });
        },
        [updateDraft]
    );

    const updateConfigParam = useCallback(
        (pid: number, updates: Partial<IAppEditConfigParam>) => {
            updateDraft((current) => ({
                ...current,
                configParams: current.configParams.map((param) =>
                    param.pid === pid ? { ...param, ...updates } : param
                ),
            }));
        },
        [updateDraft]
    );

    const removeConfigParam = useCallback(
        (pid: number) => {
            updateDraft((current) => ({
                ...current,
                configParams: current.configParams.filter((param) => param.pid !== pid),
            }));
        },
        [updateDraft]
    );

    const moveConfigParamUp = useCallback(
        (pid: number) => {
            updateDraft((current) => {
                const index = current.configParams.findIndex((param) => param.pid === pid);
                if (index <= 0) return current;
                const configParams = [...current.configParams];
                const currentOrder = configParams[index]._order || index + 1;
                const previousOrder = configParams[index - 1]._order || index;
                configParams[index] = { ...configParams[index], _order: previousOrder };
                configParams[index - 1] = { ...configParams[index - 1], _order: currentOrder };
                sortConfigParamsByOrder(configParams);
                return { ...current, configParams };
            });
        },
        [updateDraft]
    );

    const moveConfigParamDown = useCallback(
        (pid: number) => {
            updateDraft((current) => {
                const index = current.configParams.findIndex((param) => param.pid === pid);
                if (index < 0 || index >= current.configParams.length - 1) return current;
                const configParams = [...current.configParams];
                const currentOrder = configParams[index]._order || index + 1;
                const nextOrder = configParams[index + 1]._order || index + 2;
                configParams[index] = { ...configParams[index], _order: nextOrder };
                configParams[index + 1] = { ...configParams[index + 1], _order: currentOrder };
                sortConfigParamsByOrder(configParams);
                return { ...current, configParams };
            });
        },
        [updateDraft]
    );

    const addInput = useCallback(() => {
        updateDraft((current) => ({
            ...current,
            inputs: [...current.inputs, createDefaultInput(getNextPid(current))],
        }));
    }, [updateDraft]);

    const updateInput = useCallback(
        (pid: number, updates: Partial<IAppEditInput>) => {
            updateDraft((current) => ({
                ...current,
                inputs: current.inputs.map((input) => (input.pid === pid ? { ...input, ...updates } : input)),
            }));
        },
        [updateDraft]
    );

    const removeInput = useCallback(
        (pid: number) => {
            updateDraft((current) => ({
                ...current,
                inputs: current.inputs.filter((input) => input.pid !== pid),
            }));
        },
        [updateDraft]
    );

    const swapInputs = useCallback(
        (firstPid: number, secondPid: number) => {
            updateDraft((current) => {
                const inputs = [...current.inputs];
                const firstIndex = inputs.findIndex((input) => input.pid === firstPid);
                const secondIndex = inputs.findIndex((input) => input.pid === secondPid);
                if (firstIndex < 0 || secondIndex < 0) return current;
                [inputs[firstIndex], inputs[secondIndex]] = [inputs[secondIndex], inputs[firstIndex]];
                return { ...current, inputs };
            });
        },
        [updateDraft]
    );

    const setInputDatatype = useCallback(
        (pid: number, datatype: IDataType | null) => {
            updateDraft((current) => ({
                ...current,
                inputs: current.inputs.map((input) => {
                    if (input.pid !== pid) return input;
                    return {
                        ...input,
                        datatype: datatype ?? undefined,
                        files: datatype ? buildInputFilesFromDatatype(datatype) : [],
                        datatype_tags: [],
                    };
                }),
            }));
        },
        [updateDraft]
    );

    const addInputFile = useCallback(
        (inputPid: number, fileId?: string) => {
            updateDraft((current) => ({
                ...current,
                inputs: current.inputs.map((input) =>
                    input.pid === inputPid
                        ? {
                              ...input,
                              files: [...input.files, { id: fileId || '', file_id: fileId || '' }],
                          }
                        : input
                ),
            }));
        },
        [updateDraft]
    );

    const removeInputFile = useCallback(
        (inputPid: number, fileIndex: number) => {
            updateDraft((current) => ({
                ...current,
                inputs: current.inputs.map((input) =>
                    input.pid === inputPid
                        ? { ...input, files: input.files.filter((_, index) => index !== fileIndex) }
                        : input
                ),
            }));
        },
        [updateDraft]
    );

    const updateInputFile = useCallback(
        (inputPid: number, fileIndex: number, updates: Partial<IAppEditInput['files'][number]>) => {
            updateDraft((current) => ({
                ...current,
                inputs: current.inputs.map((input) => {
                    if (input.pid !== inputPid) return input;
                    const files = input.files.map((file, index) =>
                        index === fileIndex ? { ...file, ...updates } : file
                    );
                    return { ...input, files };
                }),
            }));
        },
        [updateDraft]
    );

    const addOutput = useCallback(() => {
        updateDraft((current) => ({
            ...current,
            outputs: [...current.outputs, createDefaultOutput(getNextPid(current))],
        }));
    }, [updateDraft]);

    const updateOutput = useCallback(
        (pid: number, updates: Partial<IAppEditOutput>) => {
            updateDraft((current) => ({
                ...current,
                outputs: current.outputs.map((output) => (output.pid === pid ? { ...output, ...updates } : output)),
            }));
        },
        [updateDraft]
    );

    const removeOutput = useCallback(
        (pid: number) => {
            updateDraft((current) => ({
                ...current,
                outputs: current.outputs.filter((output) => output.pid !== pid),
            }));
        },
        [updateDraft]
    );

    const swapOutputs = useCallback(
        (firstPid: number, secondPid: number) => {
            updateDraft((current) => {
                const outputs = [...current.outputs];
                const firstIndex = outputs.findIndex((output) => output.pid === firstPid);
                const secondIndex = outputs.findIndex((output) => output.pid === secondPid);
                if (firstIndex < 0 || secondIndex < 0) return current;
                [outputs[firstIndex], outputs[secondIndex]] = [outputs[secondIndex], outputs[firstIndex]];
                return { ...current, outputs };
            });
        },
        [updateDraft]
    );

    const handleCancel = useCallback(() => {
        navigate(-1);
    }, [navigate]);

    const handleSubmit = useCallback(() => {
        if (!draft) return;
        const validation = validateEditDraft(draft, datatypesMap || new Map());
        if (!validation.ok) {
            enqueueSnackbar({ variant: 'error', message: validation.error });
            return;
        }

        const payload = serializeEditDraft(draft);
        updateApp(payload, {
            onSuccess: () => {
                enqueueSnackbar({ variant: 'success', message: 'App updated successfully' });
                setIsDirty(false);
            },
            onError: () => {
                enqueueSnackbar({ variant: 'error', message: 'There was an error updating this app' });
            },
        });
    }, [datatypesMap, draft, enqueueSnackbar, updateApp]);

    if (!draft) return null;

    return {
        draft,
        updateAppField,
        addMaintainer,
        removeMaintainer,
        setProjects,
        addConfigParam,
        updateConfigParam,
        removeConfigParam,
        moveConfigParamUp,
        moveConfigParamDown,
        addInput,
        updateInput,
        removeInput,
        swapInputs,
        setInputDatatype,
        addInputFile,
        removeInputFile,
        updateInputFile,
        addOutput,
        updateOutput,
        removeOutput,
        swapOutputs,
        handleCancel,
        handleSubmit,
        isSubmitting,
        isDirty,
    };
}

export default useAppEdit;
