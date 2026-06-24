import {
    convertAppToEditDraft,
    createDefaultConfigParam,
    createDefaultInput,
    createDefaultOutput,
    getMaxConfigParamOrder,
    IAppEditConfigParam,
    IAppEditDraft,
    IAppEditInput,
    IAppEditOutput,
    sortConfigParamsByOrder,
    buildInputFilesFromDatatype,
} from '@/features/Apps/appEditHelpers';
import { IApp, IDataType } from '@/models/App.model';
import { getId } from '@/utils/common';
import { useCallback, useEffect, useState } from 'react';

export type AppEditFormApi = {
    draft: IAppEditDraft;
    updateAppField: <K extends keyof IApp>(field: K, value: IApp[K]) => void;
    setDeprecatedByApp: (app: IApp | null) => void;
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
    setInputDatatype: (pid: number, datatype: IDataType | null, datatypesMap: Map<string, IDataType>) => void;
    addInputFile: (inputPid: number, fileId?: string) => void;
    removeInputFile: (inputPid: number, fileIndex: number) => void;
    updateInputFile: (inputPid: number, fileIndex: number, updates: Partial<IAppEditInput['files'][number]>) => void;
    addOutput: () => void;
    updateOutput: (pid: number, updates: Partial<IAppEditOutput>) => void;
    removeOutput: (pid: number) => void;
    swapOutputs: (firstPid: number, secondPid: number) => void;
};

function useAppEditForm(app: IApp | undefined): AppEditFormApi | null {
    const [draft, setDraft] = useState<IAppEditDraft | null>(null);

    useEffect(() => {
        if (!app) {
            setDraft(null);
            return;
        }
        setDraft(convertAppToEditDraft(app));
    }, [app?._id]);

    const updateDraft = useCallback((updater: (current: IAppEditDraft) => IAppEditDraft) => {
        setDraft((current) => (current ? updater(current) : current));
    }, []);

    const updateAppField = useCallback<AppEditFormApi['updateAppField']>(
        (field, value) => {
            updateDraft((current) => ({
                ...current,
                app: { ...current.app, [field]: value },
            }));
        },
        [updateDraft]
    );

    const setDeprecatedByApp = useCallback(
        (deprecatedApp: IApp | null) => {
            updateDraft((current) => ({
                ...current,
                app: { ...current.app, deprecated_by: deprecatedApp || undefined },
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
                configParams.push(createDefaultConfigParam(type, getMaxConfigParamOrder(configParams)));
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
            inputs: [...current.inputs, createDefaultInput()],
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
        (pid: number, datatype: IDataType | null, datatypesMap: Map<string, IDataType>) => {
            updateDraft((current) => ({
                ...current,
                inputs: current.inputs.map((input) => {
                    if (input.pid !== pid) return input;
                    const resolved = datatype || undefined;
                    const dtype =
                        resolved && typeof resolved === 'object'
                            ? resolved
                            : resolved
                              ? datatypesMap.get(getId(resolved) || '')
                              : undefined;
                    const files = dtype ? buildInputFilesFromDatatype(dtype) : [];
                    return {
                        ...input,
                        datatype: resolved,
                        files,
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
            outputs: [...current.outputs, createDefaultOutput()],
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

    if (!draft) return null;

    return {
        draft,
        updateAppField,
        setDeprecatedByApp,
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
    };
}

export default useAppEditForm;
