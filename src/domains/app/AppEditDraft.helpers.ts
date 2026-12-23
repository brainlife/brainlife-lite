import {
    IAppEditConfigParam,
    IAppEditDraft,
    IAppEditInput,
    IAppEditInputFile,
    IAppEditOutput,
} from '@/domains/app/AppEditDraft.model';
import { IDatatypesMap } from '@/domains/datatype/datatypeQueries';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { IApp, IAppConfig } from '@/domains/app/App.model';
import { getId } from '@/lib/mongoId';
import { v4 as uuidv4 } from 'uuid';

export function getNextPid(draft: IAppEditDraft): number {
    const pids = [...draft.configParams, ...draft.inputs, ...draft.outputs].map((row) => row.pid);
    return Math.max(0, ...pids) + 1;
}

export function convertAppToEditDraft(app: IApp): IAppEditDraft {
    let lastPid = 0;
    const createPid = () => ++lastPid;
    const inputIdToInputFiles: Record<string, IAppEditInputFile[]> = {};
    const configParams: IAppEditConfigParam[] = [];

    for (const [configKey, param] of Object.entries(app.config || {})) {
        const entry = { ...param, id: configKey };
        if (param.type === 'input') {
            const inputId = param.input_id;
            if (!inputId) continue;
            if (!inputIdToInputFiles[inputId]) {
                inputIdToInputFiles[inputId] = [];
            }
            inputIdToInputFiles[inputId].push({
                id: configKey,
                file_id: param.file_id || '',
            });
        } else {
            // extra defense just in case the app config passes a boolean as a string into the default value
            const newConfigParam = { ...entry, pid: createPid(), id: configKey };
            if (param.type === 'boolean') {
                newConfigParam.default = typeof param.default === 'boolean' ? param.default : false;
            }
            configParams.push(newConfigParam);
        }
    }

    const inputs: IAppEditInput[] = (app.inputs || []).map((input) => ({
        ...input,
        pid: createPid(),
        files: inputIdToInputFiles[input.id || ''] || [],
        datatype_tags: input.datatype_tags || [],
    }));

    const outputs: IAppEditOutput[] = (app.outputs || []).map((output) => {
        const { files: apiFiles, ...outputRest } = output;
        const editOutput: IAppEditOutput = {
            ...outputRest,
            pid: createPid(),
            datatype_tags: output.datatype_tags || [],
            archive: output.archive !== false,
            files: apiFiles ? JSON.stringify(apiFiles, null, 4) : undefined,
        };
        return editOutput;
    });

    sortConfigParamsByOrder(configParams);

    return {
        app: { ...app, deprecated_by: getId(app.deprecated_by) },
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

export function getDatatypeMapEntry(
    datatype: IDataType | string | undefined,
    datatypesMap: IDatatypesMap | undefined
): ReturnType<IDatatypesMap['get']> {
    if (!datatype || !datatypesMap) return undefined;
    const datatypeId = getId(datatype);
    if (!datatypeId) return undefined;
    const fromMap = datatypesMap.get(datatypeId);
    return fromMap;
}

export function isRawDatatype(
    datatype: IDataType | string | undefined,
    datatypesMap: IDatatypesMap | undefined
): boolean {
    const dtype = getDatatypeMapEntry(datatype, datatypesMap)?.datatype;
    return dtype?.name === 'raw';
}

export function buildInputFilesFromDatatype(datatype: IDataType | undefined): IAppEditInputFile[] {
    if (!datatype?.files) return [];
    return datatype.files.map((file) => ({
        id: file.id || '',
        file_id: file.id || '',
    }));
}

export function validateEditDraft(
    draft: IAppEditDraft,
    datatypesMap: IDatatypesMap | undefined
): { ok: boolean; error?: string } {
    const { app, configParams, inputs, outputs } = draft;

    if (!app.name?.trim()) {
        return { ok: false, error: 'please specify app name' };
    }

    if (!app.github?.trim()) {
        return { ok: false, error: 'please specify github repo' };
    }

    const github = app.github.trim();
    if (github.split('/').length !== 2) {
        return { ok: false, error: "please enter github repo in 'orgname/reponame' format" };
    }

    if (!(app.admins || []).some((adminId) => adminId.trim())) {
        return { ok: false, error: 'please specify at least one maintainer' };
    }

    const configKeys = new Set<string>();
    const inputIds = new Set<string>();
    const outputIds = new Set<string>();
    const paramIds = new Set<string>();

    for (const input of inputs) {
        if (!input.id) {
            return { ok: false, error: 'Not all input ids are defined' };
        }
        if (inputIds.has(input.id)) {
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

        const datatype = getDatatypeMapEntry(input.datatype, datatypesMap)?.datatype;
        if (datatype?.name === 'raw' && (input.datatype_tags || []).length === 0) {
            return {
                ok: false,
                error: `All raw input datatypes should have at least 1 datatype tag (when checking input '${input.id}').`,
            };
        }

        if (!input.files || input.files.length === 0) {
            return { ok: false, error: `No file mapping given for input '${input.id}'` };
        }

        for (const file of input.files) {
            if (!file.id) {
                return { ok: false, error: `Not all file ids for input '${input.id}' are non-null` };
            }
            if (file.id.includes('.')) {
                return { ok: false, error: 'config.json (for input file) key must not contain a "." (period)' };
            }
            if (configKeys.has(file.id)) {
                return {
                    ok: false,
                    error: `Duplicate config.json key '${file.id}' found in file mappings across inputs. All inputs must have unique config.json keys.`,
                };
            }
            configKeys.add(file.id);
        }
        inputIds.add(input.id);
    }

    for (const output of outputs) {
        if (output.files) {
            try {
                JSON.parse(output.files);
            } catch {
                return { ok: false, error: `Failed to parse JSON given for output:${output.id}` };
            }
        }

        if (!output.id) {
            return { ok: false, error: 'Output directory name is empty' };
        }
        if (outputIds.has(output.id)) {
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

        const datatype = getDatatypeMapEntry(output.datatype, datatypesMap)?.datatype;
        if (datatype?.name === 'raw' && (output.datatype_tags || []).length === 0) {
            return {
                ok: false,
                error: `All raw output datatypes should have at least 1 datatype tag (when checking '${output.id}').`,
            };
        }

        if (output.datatype_tags_pass && !inputIds.has(output.datatype_tags_pass)) {
            return {
                ok: false,
                error: `Passthrough was specified for output: ${output.id} but the app has no such input: ${output.datatype_tags_pass}`,
            };
        }

        outputIds.add(output.id);
    }

    for (const param of configParams) {
        if (!param.id) {
            return { ok: false, error: 'Not all configuration parameter ids are defined' };
        }
        if (param.id.includes('.')) {
            return {
                ok: false,
                error: 'config.json key (for configuration parameter) must not contains a "." (period)',
            };
        }
        if (configKeys.has(param.id)) {
            return {
                ok: false,
                error: `Duplicate ID '${param.id}' found. (Hint: was this ID used as a config.json key, or input file mapping ID already?)`,
            };
        }
        if (paramIds.has(param.id)) {
            return { ok: false, error: `Duplicate ID '${param.id}' found in list of config parameters` };
        }

        if (param.type === 'number') {
            const min = param.min;
            const max = param.max;
            if (
                typeof min === 'number' &&
                Number.isFinite(min) &&
                typeof max === 'number' &&
                Number.isFinite(max) &&
                min > max
            ) {
                return {
                    ok: false,
                    error: `Configuration parameter '${param.id}': min cannot be greater than max`,
                };
            }
        }

        configKeys.add(param.id);
        paramIds.add(param.id);
    }

    return { ok: true };
}

export function serializeEditDraft(draft: IAppEditDraft): IApp {
    const { app, configParams, inputs, outputs } = draft;
    const config: Record<string, IAppConfig> = {};

    for (const input of inputs) {
        for (const file of input.files) {
            config[file.id] = {
                type: 'input',
                file_id: file.file_id,
                input_id: input.id,
            };
        }
    }

    for (const param of configParams) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars -- pid is destructured out to leave the draft-only field off the serialized app; the config has no ignoreRestSiblings
        const { pid: _paramPid, ...paramData } = param;
        config[param.id] = { ...paramData };
    }

    const serializedInputs = inputs.map((input) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars -- pid and files are destructured out to leave the draft-only fields off the serialized app; the config has no ignoreRestSiblings
        const { pid: _inputPid, files: _inputFiles, ...rest } = input;
        return {
            ...rest,
            datatype: getId(input.datatype) || input.datatype,
        };
    });

    const serializedOutputs: IApp['outputs'] = outputs.map((output) => {
        let parsedFiles: IApp['outputs'][number]['files'] = null;
        if (output.files) {
            parsedFiles = JSON.parse(output.files) as IApp['outputs'][number]['files'];
        }

        // eslint-disable-next-line @typescript-eslint/no-unused-vars -- pid and files are destructured out to leave the draft-only fields off the serialized app; the config has no ignoreRestSiblings
        const { pid: _outputPid, files: _outputFilesJson, ...outputRest } = output;
        return {
            ...outputRest,
            datatype: getId(output.datatype) || output.datatype,
            files: parsedFiles,
            datatype_tags_pass: output.datatype_tags_pass ?? null,
        };
    });

    return {
        ...app,
        github: app.github!.trim(),
        config,
        inputs: serializedInputs,
        outputs: serializedOutputs,
        deprecated_by: getId(app.deprecated_by),
    };
}

export function createDefaultConfigParam(
    type: IAppEditConfigParam['type'],
    maxOrder: number,
    pid: number
): IAppEditConfigParam {
    const param: IAppEditConfigParam = {
        id: '',
        type,
        placeholder: '',
        advanced: false,
        desc: '',
        default: '',
        _order: maxOrder + 1,
        pid,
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
        case 'string':
        case 'input':
        case 'github-branch':
        case 'preferred-resource':
        case undefined:
        default:
            break;
    }

    return param;
}

export function createDefaultInput(pid: number): IAppEditInput {
    return {
        pid,
        id: '',
        datatype: undefined,
        datatype_tags: [],
        optional: false,
        multi: false,
        files: [],
    };
}

export function createDefaultOutput(pid: number): IAppEditOutput {
    return {
        pid,
        id: '',
        datatype: undefined,
        datatype_tags: [],
        datatype_tags_pass: null,
        archive: true,
    };
}

export function createNewAppEditDraft(): IAppEditDraft {
    return {
        app: {
            _id: uuidv4(),
            name: '',
            desc: '',
            github: '',
            admins: [],
            inputs: [],
            outputs: [],
            projects: [],
            _canedit: true,
        },
        configParams: [],
        inputs: [],
        outputs: [],
    };
}
