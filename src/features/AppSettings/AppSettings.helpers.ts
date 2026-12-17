import {
    buildInputFilesFromDatatype,
    createDefaultConfigParam,
    createDefaultInput,
    createDefaultOutput,
    getNextPid,
    sortConfigParamsByOrder,
} from '@/domains/app/AppEditDraft.helpers';
import { IAppEditConfigParam, IAppEditDraft, IAppEditInput, IAppEditOutput } from '@/domains/app/AppEditDraft.model';
import { IApp } from '@/domains/app/App.model';
import { IDataType } from '@/domains/datatype/Datatype.model';

export type DraftUpdater = (current: IAppEditDraft) => IAppEditDraft;

export function setAppField<K extends keyof IApp>(draft: IAppEditDraft, field: K, value: IApp[K]): IAppEditDraft {
    return { ...draft, app: { ...draft.app, [field]: value } };
}

export function addMaintainerToDraft(draft: IAppEditDraft, userSub: string): IAppEditDraft {
    const admins = new Set(draft.app.admins || []);
    admins.add(userSub);
    return { ...draft, app: { ...draft.app, admins: Array.from(admins) } };
}

export function removeMaintainerFromDraft(draft: IAppEditDraft, userSub: string): IAppEditDraft {
    return {
        ...draft,
        app: { ...draft.app, admins: (draft.app.admins || []).filter((adminId) => adminId !== userSub) },
    };
}

export function addConfigParamToDraft(draft: IAppEditDraft, type: IAppEditConfigParam['type']): IAppEditDraft {
    const configParams = [...draft.configParams];
    const maxOrder = configParams.reduce((max, param) => Math.max(max, param._order || 0), 1);
    configParams.push(createDefaultConfigParam(type, maxOrder, getNextPid(draft)));
    sortConfigParamsByOrder(configParams);
    return { ...draft, configParams };
}

export function updateConfigParamInDraft(
    draft: IAppEditDraft,
    pid: number,
    updates: Partial<IAppEditConfigParam>
): IAppEditDraft {
    return {
        ...draft,
        configParams: draft.configParams.map((param) => (param.pid === pid ? { ...param, ...updates } : param)),
    };
}

export function removeConfigParamFromDraft(draft: IAppEditDraft, pid: number): IAppEditDraft {
    return { ...draft, configParams: draft.configParams.filter((param) => param.pid !== pid) };
}

export function moveConfigParamInDraft(draft: IAppEditDraft, pid: number, direction: 'up' | 'down'): IAppEditDraft {
    const index = draft.configParams.findIndex((param) => param.pid === pid);
    const neighborIndex = direction === 'up' ? index - 1 : index + 1;
    if (index < 0 || neighborIndex < 0 || neighborIndex >= draft.configParams.length) return draft;
    const configParams = [...draft.configParams];
    const currentOrder = configParams[index]._order || index + 1;
    const neighborOrder = configParams[neighborIndex]._order || neighborIndex + 1;
    configParams[index] = { ...configParams[index], _order: neighborOrder };
    configParams[neighborIndex] = { ...configParams[neighborIndex], _order: currentOrder };
    sortConfigParamsByOrder(configParams);
    return { ...draft, configParams };
}

export function addInputToDraft(draft: IAppEditDraft): IAppEditDraft {
    return { ...draft, inputs: [...draft.inputs, createDefaultInput(getNextPid(draft))] };
}

export function updateInputInDraft(draft: IAppEditDraft, pid: number, updates: Partial<IAppEditInput>): IAppEditDraft {
    return { ...draft, inputs: draft.inputs.map((input) => (input.pid === pid ? { ...input, ...updates } : input)) };
}

export function removeInputFromDraft(draft: IAppEditDraft, pid: number): IAppEditDraft {
    return { ...draft, inputs: draft.inputs.filter((input) => input.pid !== pid) };
}

export function swapInputsInDraft(draft: IAppEditDraft, firstPid: number, secondPid: number): IAppEditDraft {
    const inputs = [...draft.inputs];
    const firstIndex = inputs.findIndex((input) => input.pid === firstPid);
    const secondIndex = inputs.findIndex((input) => input.pid === secondPid);
    if (firstIndex < 0 || secondIndex < 0) return draft;
    [inputs[firstIndex], inputs[secondIndex]] = [inputs[secondIndex], inputs[firstIndex]];
    return { ...draft, inputs };
}

export function setInputDatatypeInDraft(draft: IAppEditDraft, pid: number, datatype: IDataType | null): IAppEditDraft {
    return {
        ...draft,
        inputs: draft.inputs.map((input) => {
            if (input.pid !== pid) return input;
            return {
                ...input,
                datatype: datatype ?? undefined,
                files: datatype ? buildInputFilesFromDatatype(datatype) : [],
                datatype_tags: [],
            };
        }),
    };
}

export function addInputFileToDraft(draft: IAppEditDraft, inputPid: number, fileId?: string): IAppEditDraft {
    return {
        ...draft,
        inputs: draft.inputs.map((input) =>
            input.pid === inputPid
                ? { ...input, files: [...input.files, { id: fileId || '', file_id: fileId || '' }] }
                : input
        ),
    };
}

export function removeInputFileFromDraft(draft: IAppEditDraft, inputPid: number, fileIndex: number): IAppEditDraft {
    return {
        ...draft,
        inputs: draft.inputs.map((input) =>
            input.pid === inputPid ? { ...input, files: input.files.filter((_, index) => index !== fileIndex) } : input
        ),
    };
}

export function updateInputFileInDraft(
    draft: IAppEditDraft,
    inputPid: number,
    fileIndex: number,
    updates: Partial<IAppEditInput['files'][number]>
): IAppEditDraft {
    return {
        ...draft,
        inputs: draft.inputs.map((input) => {
            if (input.pid !== inputPid) return input;
            const files = input.files.map((file, index) => (index === fileIndex ? { ...file, ...updates } : file));
            return { ...input, files };
        }),
    };
}

export function addOutputToDraft(draft: IAppEditDraft): IAppEditDraft {
    return { ...draft, outputs: [...draft.outputs, createDefaultOutput(getNextPid(draft))] };
}

export function updateOutputInDraft(
    draft: IAppEditDraft,
    pid: number,
    updates: Partial<IAppEditOutput>
): IAppEditDraft {
    return {
        ...draft,
        outputs: draft.outputs.map((output) => (output.pid === pid ? { ...output, ...updates } : output)),
    };
}

export function removeOutputFromDraft(draft: IAppEditDraft, pid: number): IAppEditDraft {
    return { ...draft, outputs: draft.outputs.filter((output) => output.pid !== pid) };
}

export function swapOutputsInDraft(draft: IAppEditDraft, firstPid: number, secondPid: number): IAppEditDraft {
    const outputs = [...draft.outputs];
    const firstIndex = outputs.findIndex((output) => output.pid === firstPid);
    const secondIndex = outputs.findIndex((output) => output.pid === secondPid);
    if (firstIndex < 0 || secondIndex < 0) return draft;
    [outputs[firstIndex], outputs[secondIndex]] = [outputs[secondIndex], outputs[firstIndex]];
    return { ...draft, outputs };
}
