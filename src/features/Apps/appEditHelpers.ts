import { IApp, IAppConfig, IDataType } from '@/models/App.model';
import { getId } from '@/utils/common';

type IAppInput = IApp['inputs'][number];
type IAppOutput = IApp['outputs'][number];

export interface IAppEditInputFile {
    id: string;
    file_id: string;
}

export interface IAppEditInput extends IAppInput {
    pid: number;
    files: IAppEditInputFile[];
    desc?: string;
}

export interface IAppEditOutput extends IAppOutput {
    pid: number;
    _files?: string;
}

export interface IAppEditConfigParam extends IAppConfig {
    pid: number;
    id: string;
}

export interface IAppEditDraft {
    app: IApp;
    configParams: IAppEditConfigParam[];
    inputs: IAppEditInput[];
    outputs: IAppEditOutput[];
}

let nextPid = 1;
function createPid() {
    return nextPid++;
}

export function convertAppToEditDraft(app: IApp): IAppEditDraft {
    nextPid = 1;
    const inputFilesByInputId: Record<string, IAppEditInputFile[]> = {};
    const configParams: IAppEditConfigParam[] = [];

    for (const [configKey, param] of Object.entries(app.config || {})) {
        const entry = { ...param, id: configKey };
        if (param.type === 'input') {
            const inputId = param.input_id;
            if (!inputId) continue;
            if (!inputFilesByInputId[inputId]) {
                inputFilesByInputId[inputId] = [];
            }
            inputFilesByInputId[inputId].push({
                id: configKey,
                file_id: param.file_id || '',
            });
        } else {
            configParams.push({
                ...entry,
                pid: createPid(),
                id: configKey,
            });
        }
    }

    const inputs: IAppEditInput[] = (app.inputs || []).map((input) => ({
        ...input,
        pid: createPid(),
        files: inputFilesByInputId[input.id || ''] || [],
        datatype_tags: input.datatype_tags || [],
    }));

    const outputs: IAppEditOutput[] = (app.outputs || []).map((output) => {
        const editOutput: IAppEditOutput = {
            ...output,
            pid: createPid(),
            datatype_tags: output.datatype_tags || [],
            archive: output.archive !== false,
        };
        if (output.files) {
            editOutput._files = JSON.stringify(output.files, null, 4);
        }
        return editOutput;
    });

    sortConfigParamsByOrder(configParams);

    return {
        app: { ...app },
        configParams,
        inputs,
        outputs,
    };
}

export function sortConfigParamsByOrder(configParams: IAppEditConfigParam[]) {
    let maxOrder = 1;
    for (const param of configParams) {
        if ((param._order || 0) > maxOrder) {
            maxOrder = param._order || 0;
        }
    }
    for (const param of configParams) {
        if (!param._order) {
            param._order = ++maxOrder;
        }
    }
    configParams.sort((a, b) => (a._order || 0) - (b._order || 0));
}

export function getMaxConfigParamOrder(configParams: IAppEditConfigParam[]) {
    let maxOrder = 1;
    for (const param of configParams) {
        if ((param._order || 0) > maxOrder) {
            maxOrder = param._order || 0;
        }
    }
    return maxOrder;
}

export function defaultOutputFileMap(datatype: IDataType | undefined): string {
    if (!datatype?.files) return '';
    const def: Record<string, string> = {};
    datatype.files.forEach((file) => {
        def[file.id || ''] = file.filename || file.dirname || '';
    });
    return JSON.stringify(def, null, 4);
}

export function getDatatypeFromMap(
    datatype: IDataType | string | undefined,
    datatypesMap: Map<string, IDataType>
): IDataType | undefined {
    if (!datatype) return undefined;
    const datatypeId = getId(datatype);
    if (datatypeId) {
        const fromMap = datatypesMap.get(datatypeId);
        if (fromMap) return fromMap;
    }
    if (typeof datatype === 'object') return datatype;
    return undefined;
}

export { getDatatypeTagOptions } from '@/features/Apps/datatypeTagHelpers';

export function isRawDatatype(
    datatype: IDataType | string | undefined,
    datatypesMap: Map<string, IDataType>
): boolean {
    const dtype = getDatatypeFromMap(datatype, datatypesMap);
    return dtype?.name === 'raw';
}

export function buildInputFilesFromDatatype(datatype: IDataType | undefined): IAppEditInputFile[] {
    if (!datatype?.files) return [];
    return datatype.files.map((file) => ({
        id: file.id || '',
        file_id: file.id || '',
    }));
}

export type ValidateEditDraftResult =
    | { ok: true; payload: IApp }
    | { ok: false; error: string };

export function validateAndSerializeEditDraft(
    draft: IAppEditDraft,
    datatypesMap: Map<string, IDataType>
): ValidateEditDraftResult {
    const { app, configParams, inputs, outputs } = draft;

    if (!app.github?.trim()) {
        return { ok: false, error: 'please specify github repo' };
    }

    const github = app.github.trim();
    if (github.split('/').length !== 2) {
        return { ok: false, error: "please enter github repo in 'orgname/reponame' format" };
    }

    const config: Record<string, IAppConfig> = {};
    const inputTable: Record<string, boolean> = {};
    const outputTable: Record<string, boolean> = {};
    const paramTable: Record<string, boolean> = {};

    for (const input of inputs) {
        if (!input.id) {
            return { ok: false, error: 'Not all input ids are non-null' };
        }
        if (inputTable[input.id]) {
            return { ok: false, error: `Duplicate ID '${input.id}' found in list of inputs` };
        }
        if (!input.datatype) {
            return { ok: false, error: `No datatype given for input '${input.id}'` };
        }
        if (!/^[0-9a-zA-Z_-]+$/.test(input.id)) {
            return {
                ok: false,
                error: `Please use only alpha numeric characters (and _ or -) for input id: ${input.id}`,
            };
        }

        const datatype = getDatatypeFromMap(input.datatype, datatypesMap);
        if (datatype?.name === 'raw' && (input.datatype_tags || []).length === 0) {
            return {
                ok: false,
                error: `All raw input datatypes should have at least 1 datatype tag (when checking input '${input.id}').`,
            };
        }

        inputTable[input.id] = true;

        if (!input.files || input.files.length === 0) {
            return { ok: false, error: `No file mapping given for input '${input.id}'` };
        }

        for (const file of input.files) {
            if (!file.id) {
                return { ok: false, error: `Not all file ids for input '${input.id}' are non-null` };
            }
            if (file.id.includes('.')) {
                return { ok: false, error: 'config.json (for input file) must not contains .(dot)' };
            }
            if (config[file.id]) {
                return {
                    ok: false,
                    error: `Duplicate config.json key '${file.id}' found when checking file mapping`,
                };
            }
            config[file.id] = {
                type: 'input',
                file_id: file.file_id,
                input_id: input.id,
            };
        }
    }

    const serializedOutputs: IApp['outputs'] = [];

    for (const output of outputs) {
        let parsedFiles: IApp['outputs'][number]['files'] = null;
        if (output._files) {
            try {
                parsedFiles = JSON.parse(output._files);
            } catch {
                return { ok: false, error: `Failed to parse JSON given for output:${output.id}` };
            }
        }

        if (!output.id) {
            return { ok: false, error: 'Output directory name is empty' };
        }
        if (outputTable[output.id]) {
            return { ok: false, error: `Duplicate ID '${output.id}' found in list of outputs` };
        }
        if (!output.datatype) {
            return { ok: false, error: `No datatype given for output '${output.id}'` };
        }
        if (!/^[0-9a-zA-Z_-]+$/.test(output.id)) {
            return {
                ok: false,
                error: `Please use only alpha numeric characters (and _ or -) for output id: ${output.id}`,
            };
        }

        const datatype = getDatatypeFromMap(output.datatype, datatypesMap);
        if (datatype?.name === 'raw' && (output.datatype_tags || []).length === 0) {
            return {
                ok: false,
                error: `All raw output datatypes should have at least 1 datatype tag (when checking '${output.id}').`,
            };
        }

        outputTable[output.id] = true;

        if (output.datatype_tags_pass && !inputTable[output.datatype_tags_pass]) {
            return { ok: false, error: `Datatype Tags Passthrough id is invalid for output:${output.id}` };
        }

        const { pid: _pid, _files: __files, ...outputRest } = output;
        serializedOutputs.push({
            ...outputRest,
            datatype: getId(output.datatype) || output.datatype,
            files: parsedFiles,
            datatype_tags_pass: output.datatype_tags_pass ?? null,
        });
    }

    for (const param of configParams) {
        if (!param.id) {
            return { ok: false, error: 'Not all configuration parameter ids are non-null' };
        }
        if (param.id.includes('.')) {
            return { ok: false, error: 'config.json key (for configuration parameter) must not contains .(dot)' };
        }
        if (config[param.id]) {
            return {
                ok: false,
                error: `Duplicate ID '${param.id}' used for config.json key or input file mapping ID`,
            };
        }
        if (paramTable[param.id]) {
            return { ok: false, error: `Duplicate ID '${param.id}' found in list of config parameters` };
        }

        paramTable[param.id] = true;
        const { pid: _pid, ...paramData } = param;
        config[param.id] = { ...paramData };
    }

    const serializedInputs = inputs.map((input) => {
        const { pid: _pid, files: _files, ...rest } = input;
        return {
            ...rest,
            datatype: getId(input.datatype) || input.datatype,
        };
    });

  const deprecatedBy =
        typeof app.deprecated_by === 'object' && app.deprecated_by !== null
            ? getId(app.deprecated_by as IApp)
            : app.deprecated_by;

    const payload: IApp = {
        ...app,
        github,
        config,
        inputs: serializedInputs,
        outputs: serializedOutputs,
        deprecated_by: deprecatedBy || undefined,
    };

    return { ok: true, payload };
}

export function createDefaultConfigParam(type: IAppEditConfigParam['type'], maxOrder: number): IAppEditConfigParam {
    const param: IAppEditConfigParam = {
        id: '',
        type,
        placeholder: '',
        advanced: false,
        desc: '',
        default: '',
        _order: maxOrder + 1,
        pid: createPid(),
    };

    switch (type) {
        case 'boolean':
            param.default = false;
            break;
        case 'enum':
            param.options = [];
            break;
        case 'number':
            param.default = null;
            break;
        default:
            break;
    }

    return param;
}

export function createDefaultInput(): IAppEditInput {
    return {
        pid: createPid(),
        id: '',
        datatype: undefined,
        datatype_tags: [],
        optional: false,
        multi: false,
        files: [],
    };
}

export function createDefaultOutput(): IAppEditOutput {
    return {
        pid: createPid(),
        id: '',
        datatype: undefined,
        datatype_tags: [],
        datatype_tags_pass: null,
        archive: true,
        files: null,
    };
}
