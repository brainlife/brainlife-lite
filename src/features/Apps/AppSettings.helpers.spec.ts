import { convertAppToEditDraft, serializeEditDraft, validateEditDraft } from '@/features/Apps/AppSettings.helpers';
import { IAppEditDraft } from '@/features/Apps/AppSettings.types';
import { IDatatypesMap } from '@/domains/datatype/datatypeQueries';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { IApp } from '@/domains/app/App.model';

const t1Datatype: IDataType = { _id: 'datatype-t1', name: 't1' };
const rawDatatype: IDataType = { _id: 'datatype-raw', name: 'raw' };

const datatypesMap: IDatatypesMap = new Map([
    ['datatype-t1', { datatype: t1Datatype, datatypeTags: [] }],
    ['datatype-raw', { datatype: rawDatatype, datatypeTags: ['anat'] }],
]);

function buildSampleApp(): IApp {
    return {
        _id: 'app-1',
        name: 'Test App',
        desc: 'A test app',
        github: '  org/repo  ',
        admins: ['admin-a'],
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
    };
}

function buildValidDraft(overrides: Partial<IAppEditDraft> = {}): IAppEditDraft {
    const base = convertAppToEditDraft(buildSampleApp());
    return {
        ...base,
        ...overrides,
        app: { ...base.app, ...overrides.app },
        inputs: overrides.inputs ?? base.inputs,
        outputs: overrides.outputs ?? base.outputs,
        configParams: overrides.configParams ?? base.configParams,
    };
}

describe('convertAppToEditDraft', () => {
    it('splits config into input file mappings and non-input config params', () => {
        const draft = convertAppToEditDraft(buildSampleApp());

        expect(draft.configParams.map((param) => param.id)).toEqual(['threads', 'verbose']);
        expect(draft.inputs).toHaveLength(1);
        expect(draft.inputs[0].files).toEqual([{ id: 'input_file_1', file_id: 't1w' }]);
    });

    it('assigns sequential pids and stringifies output files', () => {
        const draft = convertAppToEditDraft(buildSampleApp());

        expect(draft.configParams[0].pid).toBe(1);
        expect(draft.configParams[1].pid).toBe(2);
        expect(draft.inputs[0].pid).toBe(3);
        expect(draft.outputs[0].pid).toBe(4);
        expect(draft.outputs[0].files).toBe(JSON.stringify({ 'out.nii.gz': 'path/to/file' }, null, 4));
    });

    it('normalizes boolean config params to always have a boolean default', () => {
        const app = buildSampleApp();
        app.config = {
            flag: {
                type: 'boolean',
                _order: 1,
            },
        };
        const draft = convertAppToEditDraft(app);

        expect(draft.configParams[0].default).toBe(false);
    });

    it('sorts config params by _order and assigns missing orders', () => {
        const app = buildSampleApp();
        app.config = {
            ...app.config,
            z_param: { type: 'string', default: '' },
            threads: { ...app.config!.threads, _order: 1 },
        };

        const draft = convertAppToEditDraft(app);
        const paramIds = draft.configParams.map((param) => param.id);

        expect(paramIds.indexOf('threads')).toBeLessThan(paramIds.indexOf('verbose'));
        expect(paramIds.indexOf('verbose')).toBeLessThan(paramIds.indexOf('z_param'));
        expect(draft.configParams.find((param) => param.id === 'z_param')?._order).toBeDefined();
    });

    it('preserves app metadata on the draft', () => {
        const draft = convertAppToEditDraft(buildSampleApp());

        expect(draft.app._id).toBe('app-1');
        expect(draft.app.name).toBe('Test App');
        expect(draft.app.github).toBe('  org/repo  ');
    });

    it('normalizes populated deprecated_by to an app id', () => {
        const draft = convertAppToEditDraft({
            ...buildSampleApp(),
            deprecated_by: 'replacement-app',
        });

        expect(draft.app.deprecated_by).toBe('replacement-app');
    });
});

describe('validateEditDraft', () => {
    it('accepts a valid draft', () => {
        expect(validateEditDraft(buildValidDraft(), datatypesMap)).toEqual({ ok: true });
    });

    it('requires app name', () => {
        const draft = buildValidDraft({ app: { ...buildValidDraft().app, name: '   ' } });
        expect(validateEditDraft(draft, datatypesMap)).toEqual({
            ok: false,
            error: 'please specify app name',
        });
    });

    it('requires github repo', () => {
        const draft = buildValidDraft({ app: { ...buildValidDraft().app, github: '' } });
        expect(validateEditDraft(draft, datatypesMap)).toEqual({
            ok: false,
            error: 'please specify github repo',
        });
    });

    it('requires github repo in org/repo format', () => {
        const draft = buildValidDraft({ app: { ...buildValidDraft().app, github: 'invalid-repo' } });
        expect(validateEditDraft(draft, datatypesMap)).toEqual({
            ok: false,
            error: "please enter github repo in 'orgname/reponame' format",
        });
    });

    it('requires at least one maintainer', () => {
        const draft = buildValidDraft({ app: { ...buildValidDraft().app, admins: [] } });
        expect(validateEditDraft(draft, datatypesMap)).toEqual({
            ok: false,
            error: 'please specify at least one maintainer',
        });
    });

    it('rejects duplicate input ids', () => {
        const draft = buildValidDraft();
        draft.inputs = [
            { ...draft.inputs[0], pid: 1, id: 'input1' },
            { ...draft.inputs[0], pid: 2, id: 'input1' },
        ];
        expect(validateEditDraft(draft, datatypesMap)).toEqual({
            ok: false,
            error: "Duplicate ID 'input1' found in list of inputs",
        });
    });

    it('rejects raw input datatypes without tags', () => {
        const draft = buildValidDraft();
        draft.inputs = [{ ...draft.inputs[0], datatype: 'datatype-raw', datatype_tags: [] }];
        expect(validateEditDraft(draft, datatypesMap)).toEqual({
            ok: false,
            error: "All raw input datatypes should have at least 1 datatype tag (when checking input 'input1').",
        });
    });

    it('rejects inputs without file mappings', () => {
        const draft = buildValidDraft();
        draft.inputs = [{ ...draft.inputs[0], files: [] }];
        expect(validateEditDraft(draft, datatypesMap)).toEqual({
            ok: false,
            error: "No file mapping given for input 'input1'",
        });
    });

    it('rejects config keys containing a dot in input file mappings', () => {
        const draft = buildValidDraft();
        draft.inputs = [
            {
                ...draft.inputs[0],
                files: [{ id: 'bad.key', file_id: 't1w' }],
            },
        ];
        expect(validateEditDraft(draft, datatypesMap)).toEqual({
            ok: false,
            error: 'config.json (for input file) key must not contain a "." (period)',
        });
    });

    it('rejects duplicate config keys between input files and config params', () => {
        const draft = buildValidDraft();
        draft.configParams = [{ ...draft.configParams[0], id: 'input_file_1', pid: 99 }];
        expect(validateEditDraft(draft, datatypesMap)).toEqual({
            ok: false,
            error: "Duplicate ID 'input_file_1' found. (Hint: was this ID used as a config.json key, or input file mapping ID already?)",
        });
    });

    it('rejects invalid output files JSON', () => {
        const draft = buildValidDraft();
        draft.outputs = [{ ...draft.outputs[0], files: '{ not json' }];
        expect(validateEditDraft(draft, datatypesMap)).toEqual({
            ok: false,
            error: 'Failed to parse JSON given for output:output1',
        });
    });

    it('rejects invalid datatype_tags_pass references', () => {
        const draft = buildValidDraft();
        draft.outputs = [{ ...draft.outputs[0], datatype_tags_pass: 'missing-input' }];
        expect(validateEditDraft(draft, datatypesMap)).toEqual({
            ok: false,
            error: 'Passthrough was specified for output: output1 but the app has no such input: missing-input',
        });
    });

    it('rejects number config params where min is greater than max', () => {
        const draft = buildValidDraft();
        draft.configParams = draft.configParams.map((param) =>
            param.id === 'threads' ? { ...param, min: 10, max: 5 } : param
        );
        expect(validateEditDraft(draft, datatypesMap)).toEqual({
            ok: false,
            error: "Configuration parameter 'threads': min cannot be greater than max",
        });
    });
});

describe('serializeEditDraft', () => {
    it('builds config from input file mappings and config params', () => {
        const draft = buildValidDraft();
        const serialized = serializeEditDraft(draft);

        expect(serialized.config).toEqual({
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
                id: 'threads',
            },
            verbose: {
                type: 'boolean',
                _order: 2,
                default: false,
                id: 'verbose',
            },
        });
    });

    it('strips edit-only fields and parses output files JSON', () => {
        const draft = buildValidDraft();
        const serialized = serializeEditDraft(draft);

        expect(serialized.inputs[0]).toEqual({
            id: 'input1',
            datatype: 'datatype-t1',
            datatype_tags: [],
            optional: false,
            multi: false,
        });
        expect(serialized.outputs[0]).toMatchObject({
            id: 'output1',
            datatype: 'datatype-t1',
            datatype_tags: ['derived'],
            datatype_tags_pass: 'input1',
            archive: true,
            files: { 'out.nii.gz': 'path/to/file' },
        });
        expect(serialized.outputs[0]).not.toHaveProperty('pid');
    });

    it('trims github and preserves deprecated_by id', () => {
        const draft = buildValidDraft({
            app: {
                ...buildValidDraft().app,
                deprecated_by: 'replacement-app',
            },
        });

        const serialized = serializeEditDraft(draft);

        expect(serialized.github).toBe('org/repo');
        expect(serialized.deprecated_by).toBe('replacement-app');
    });

    it('round-trips with convertAppToEditDraft for core app shape', () => {
        const originalApp = buildSampleApp();
        const draft = convertAppToEditDraft(originalApp);
        const serialized = serializeEditDraft(draft);

        expect(serialized.name).toBe(originalApp.name);
        expect(serialized.github).toBe('org/repo');
        expect(serialized.inputs).toEqual([
            {
                id: 'input1',
                datatype: 'datatype-t1',
                datatype_tags: [],
                optional: false,
                multi: false,
            },
        ]);
        expect(serialized.outputs[0].files).toEqual(originalApp.outputs[0].files);
        expect(serialized.config!.input_file_1).toEqual(originalApp.config!.input_file_1);
        expect(serialized.config!.threads).toMatchObject({
            type: 'number',
            placeholder: 'Threads',
            _order: 1,
            default: 4,
        });
    });
});
