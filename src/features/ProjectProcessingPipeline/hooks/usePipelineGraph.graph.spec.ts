import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildPipelineGraph, pipelineOutputTagsSatisfyInput } from './usePipelineGraph.graph';
import {
    DATATYPE_BOLD,
    DATATYPE_FREESURFER,
    DATATYPE_T1,
    makeApp,
    makePipelines,
    makeRule,
    makeSimpleProducerConsumerApps,
    pipelineGroup,
    pipelineItemRule,
} from './usePipelineGraph.testFixtures';

vi.mock('uuid', () => ({
    v4: vi.fn(() => 'generated-uuid'),
}));

describe('pipelineOutputTagsSatisfyInput', () => {
    it('matches when required positive tags are present on the output', () => {
        expect(pipelineOutputTagsSatisfyInput(['preprocessed'], ['preprocessed'], false)).toBe(true);
        expect(pipelineOutputTagsSatisfyInput(['preprocessed'], [], false)).toBe(false);
        expect(pipelineOutputTagsSatisfyInput(['preprocessed', 'space-MNI152NLin6Asym'], ['preprocessed'], false)).toBe(
            false
        );
    });

    it('matches negated tags against known static output tags', () => {
        expect(pipelineOutputTagsSatisfyInput(['!preprocessed'], [], false)).toBe(true);
        expect(pipelineOutputTagsSatisfyInput(['!preprocessed'], ['preprocessed'], false)).toBe(false);
        expect(pipelineOutputTagsSatisfyInput(['!preprocessed'], ['rest'], false)).toBe(true);
    });

    it('blocks vacuous !tag matches when datatype_tags_pass can inject unknown tags', () => {
        expect(pipelineOutputTagsSatisfyInput(['!preprocessed'], [], true)).toBe(false);
        expect(pipelineOutputTagsSatisfyInput(['!preprocessed'], ['rest'], true)).toBe(true);
        expect(pipelineOutputTagsSatisfyInput(['!preprocessed'], ['preprocessed'], true)).toBe(false);
    });

    it('still enforces positive tags when datatype_tags_pass is set', () => {
        expect(pipelineOutputTagsSatisfyInput(['preprocessed'], [], true)).toBe(false);
        expect(pipelineOutputTagsSatisfyInput(['preprocessed'], ['preprocessed'], true)).toBe(true);
        expect(pipelineOutputTagsSatisfyInput(['preprocessed', '!rest'], ['preprocessed'], true)).toBe(true);
        expect(pipelineOutputTagsSatisfyInput(['preprocessed', '!rest'], ['preprocessed', 'rest'], true)).toBe(false);
    });

    it('treats empty required tags as a match', () => {
        expect(pipelineOutputTagsSatisfyInput([], [], false)).toBe(true);
        expect(pipelineOutputTagsSatisfyInput([], ['preprocessed'], true)).toBe(true);
    });
});

describe('buildPipelineGraph', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('returns empty graph when there are no rules', () => {
        expect(buildPipelineGraph([], makePipelines([]))).toEqual({
            nodes: [],
            edges: [],
            groups: [],
            listEntries: [],
        });
    });

    it('filters removed rules and sorts remaining by create_date', () => {
        const { producerApp, consumerApp } = makeSimpleProducerConsumerApps();
        const later = makeRule({
            id: 'rule-later',
            app: producerApp,
            createDate: '2026-02-01T00:00:00.000Z',
        });
        const earlier = makeRule({
            id: 'rule-earlier',
            app: consumerApp,
            createDate: '2026-01-01T00:00:00.000Z',
        });
        const removed = makeRule({
            id: 'rule-removed',
            app: producerApp,
            removed: true,
            createDate: '2025-01-01T00:00:00.000Z',
        });

        const graph = buildPipelineGraph([later, earlier, removed], makePipelines([]));

        expect(graph.nodes.map((node) => node.ruleId)).toEqual(['rule-earlier', 'rule-later']);
        expect(graph.nodes.every((node) => node.groupId == null)).toBe(true);
        expect(graph.listEntries).toEqual([
            { type: 'rule', ruleId: 'rule-earlier' },
            { type: 'rule', ruleId: 'rule-later' },
        ]);
    });

    it('throws when a rule app is a string id instead of a populated object', () => {
        const rule = {
            _id: 'rule-1',
            app: 'app-id-only',
            removed: false,
            create_date: '2026-01-01T00:00:00.000Z',
        } as unknown as ReturnType<typeof makeRule>;

        expect(() => buildPipelineGraph([rule], makePipelines([]))).toThrow(/app is undefined/);
    });

    it('throws when a rule app is missing', () => {
        const rule = {
            _id: 'rule-1',
            removed: false,
            create_date: '2026-01-01T00:00:00.000Z',
        } as unknown as ReturnType<typeof makeRule>;

        expect(() => buildPipelineGraph([rule], makePipelines([]))).toThrow(/app is undefined/);
    });

    it('places rules into nested groups and preserves free-floating list entry order', () => {
        const { producerApp, consumerApp } = makeSimpleProducerConsumerApps();
        const orphanApp = makeApp({
            id: 'app-orphan',
            inputs: [],
            outputs: [{ id: 'out', datatype: DATATYPE_FREESURFER, datatype_tags: [] }],
        });

        const inGroupA = makeRule({ id: 'rule-a', app: producerApp, createDate: '2026-01-01T00:00:00.000Z' });
        const inGroupB = makeRule({ id: 'rule-b', app: consumerApp, createDate: '2026-01-02T00:00:00.000Z' });
        const free = makeRule({ id: 'rule-free', app: orphanApp, createDate: '2026-01-03T00:00:00.000Z' });

        const nested = pipelineGroup('nested-group', 'Nested', [pipelineItemRule('rule-b')]);
        const outer = pipelineGroup('outer-group', 'Outer', [pipelineItemRule('rule-a'), nested]);

        const graph = buildPipelineGraph(
            [inGroupA, inGroupB, free],
            makePipelines([outer, pipelineItemRule('rule-free')])
        );

        expect(graph.groups).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    id: 'outer-group',
                    name: 'Outer',
                    ruleIds: ['rule-a'],
                    pipelineItemIndex: 0,
                }),
                expect.objectContaining({
                    id: 'nested-group',
                    name: 'Nested',
                    ruleIds: ['rule-b'],
                    pipelineItemIndex: undefined,
                }),
            ])
        );
        expect(graph.nodes.find((node) => node.ruleId === 'rule-a')?.groupId).toBe('outer-group');
        expect(graph.nodes.find((node) => node.ruleId === 'rule-b')?.groupId).toBe('nested-group');
        expect(graph.nodes.find((node) => node.ruleId === 'rule-free')?.groupId).toBeUndefined();
        expect(graph.listEntries).toEqual([
            {
                type: 'group',
                group: expect.objectContaining({ id: 'outer-group' }),
            },
            { type: 'rule', ruleId: 'rule-free', pipelineItemIndex: 1 },
        ]);
    });

    it('assigns unlabeled group names and remaps unsafe group ids', () => {
        const { producerApp } = makeSimpleProducerConsumerApps();
        const rule = makeRule({ id: 'rule-1', app: producerApp });

        const graph = buildPipelineGraph(
            [rule],
            makePipelines([
                {
                    type: 'group',
                    id: 'bad id!',
                    name: '',
                    items: [pipelineItemRule('rule-1')],
                    open: true,
                },
            ])
        );

        expect(graph.groups).toHaveLength(1);
        expect(graph.groups[0].id).toBe('generated-uuid');
        expect(graph.groups[0].name).toBe('Unlabeled group 0');
        expect(graph.nodes[0].groupId).toBe('generated-uuid');
        expect(graph.listEntries).toEqual([
            {
                type: 'group',
                group: expect.objectContaining({ id: 'generated-uuid' }),
            },
        ]);
    });

    it('assigns a rule to the first group that references it and ignores later references', () => {
        const { producerApp } = makeSimpleProducerConsumerApps();
        const rule = makeRule({ id: 'rule-1', app: producerApp });

        const graph = buildPipelineGraph(
            [rule],
            makePipelines([
                pipelineGroup('group-a', 'A', [pipelineItemRule('rule-1')]),
                pipelineGroup('group-b', 'B', [pipelineItemRule('rule-1')]),
            ])
        );

        expect(graph.nodes[0].groupId).toBe('group-a');
        expect(graph.groups.find((group) => group.id === 'group-a')?.ruleIds).toEqual(['rule-1']);
        expect(graph.groups.find((group) => group.id === 'group-b')?.ruleIds).toEqual([]);
        expect(graph.listEntries.map((entry) => entry.type)).toEqual(['group', 'group']);
    });

    it('skips non-rule/non-group pipeline items such as readme blocks', () => {
        const { producerApp } = makeSimpleProducerConsumerApps();
        const rule = makeRule({ id: 'rule-1', app: producerApp });

        const graph = buildPipelineGraph(
            [rule],
            makePipelines([{ type: 'readme', id: 'readme-1', content: 'hello' } as never, pipelineItemRule('rule-1')])
        );

        expect(graph.listEntries).toEqual([{ type: 'rule', ruleId: 'rule-1', pipelineItemIndex: 1 }]);
        expect(graph.groups).toEqual([]);
    });

    it('appends orphan rules that are not referenced in pipelines', () => {
        const { producerApp, consumerApp } = makeSimpleProducerConsumerApps();
        const listed = makeRule({ id: 'rule-listed', app: producerApp });
        const orphan = makeRule({ id: 'rule-orphan', app: consumerApp });

        const graph = buildPipelineGraph([listed, orphan], makePipelines([pipelineItemRule('rule-listed')]));

        expect(graph.listEntries).toEqual([
            { type: 'rule', ruleId: 'rule-listed', pipelineItemIndex: 0 },
            { type: 'rule', ruleId: 'rule-orphan' },
        ]);
    });

    it('creates a directed edge when producer output matches consumer input datatype', () => {
        const { producerApp, consumerApp } = makeSimpleProducerConsumerApps();
        const producer = makeRule({ id: 'producer', app: producerApp, active: true });
        const consumer = makeRule({ id: 'consumer', app: consumerApp, active: false });

        const graph = buildPipelineGraph([producer, consumer], makePipelines([]));

        expect(graph.edges).toHaveLength(1);
        expect(graph.edges[0]).toMatchObject({
            sourceNodeId: 'producer',
            targetNodeId: 'consumer',
        });
        expect(graph.edges[0].ioLinks).toEqual([
            expect.objectContaining({
                sourceRuleId: 'producer',
                targetRuleId: 'consumer',
                targetInputId: 'in',
                datatypeId: DATATYPE_T1,
                sourceRuleActive: true,
                targetRuleActive: false,
                sourceCandidates: [{ sourceOutputId: 'out', datatypeTags: [], shouldArchive: false }],
            }),
        ]);
    });

    it('does not create self-loop edges for a rule matching its own output to input', () => {
        const loopApp = makeApp({
            id: 'app-loop',
            inputs: [{ id: 'in', datatype: DATATYPE_T1, datatype_tags: [] }],
            outputs: [{ id: 'out', datatype: DATATYPE_T1, datatype_tags: [] }],
        });
        const rule = makeRule({ id: 'rule-loop', app: loopApp });

        const graph = buildPipelineGraph([rule], makePipelines([]));

        expect(graph.edges).toEqual([]);
    });

    it('does not link when datatypes differ', () => {
        const producerApp = makeApp({
            id: 'app-a',
            outputs: [{ id: 'out', datatype: DATATYPE_T1, datatype_tags: [] }],
        });
        const consumerApp = makeApp({
            id: 'app-b',
            inputs: [{ id: 'in', datatype: DATATYPE_BOLD, datatype_tags: [] }],
        });

        const graph = buildPipelineGraph(
            [makeRule({ id: 'a', app: producerApp }), makeRule({ id: 'b', app: consumerApp })],
            makePipelines([])
        );

        expect(graph.edges).toEqual([]);
    });

    it('does not link when output tags fail input datatype_tags constraints', () => {
        const producerApp = makeApp({
            id: 'app-a',
            outputs: [{ id: 'out', datatype: DATATYPE_BOLD, datatype_tags: [] }],
        });
        const consumerApp = makeApp({
            id: 'app-b',
            inputs: [{ id: 'in', datatype: DATATYPE_BOLD, datatype_tags: ['preprocessed'] }],
        });

        const graph = buildPipelineGraph(
            [makeRule({ id: 'a', app: producerApp }), makeRule({ id: 'b', app: consumerApp })],
            makePipelines([])
        );

        expect(graph.edges).toEqual([]);
    });

    it('blocks reverse Timeseries→fMRIPrep edges when pass-through would vacuously satisfy !preprocessed', () => {
        // Known output tags stay empty (pass input has no static datatype_tags), so
        // Timeseries must not feed fMRIPrep's `!preprocessed` input.
        const timeseriesApp = makeApp({
            id: 'app-timeseries',
            name: 'fMRI Timeseries Extraction',
            inputs: [{ id: 'fmri', datatype: DATATYPE_BOLD, datatype_tags: [] }],
            outputs: [
                {
                    id: 'output_regress',
                    datatype: DATATYPE_BOLD,
                    datatype_tags: [],
                    datatype_tags_pass: 'fmri',
                },
            ],
        });
        const fmriprepApp = makeApp({
            id: 'app-fmriprep',
            name: 'fMRIPrep - Volume Output',
            inputs: [{ id: 'bold', datatype: DATATYPE_BOLD, datatype_tags: ['!preprocessed'] }],
            outputs: [{ id: 'bold_img', datatype: DATATYPE_BOLD, datatype_tags: ['preprocessed'] }],
        });

        const timeseries = makeRule({ id: 'timeseries', app: timeseriesApp });
        const fmriprep = makeRule({ id: 'fmriprep', app: fmriprepApp });

        const graph = buildPipelineGraph([timeseries, fmriprep], makePipelines([]));

        expect(graph.edges).toHaveLength(1);
        expect(graph.edges[0]).toMatchObject({
            sourceNodeId: 'fmriprep',
            targetNodeId: 'timeseries',
        });
        expect(graph.edges[0].ioLinks[0].sourceCandidates[0].sourceOutputId).toBe('bold_img');
    });

    it('merges passed-through input datatype tags (and extra tags) onto outputs', () => {
        const producerApp = makeApp({
            id: 'app-producer',
            inputs: [{ id: 'src', datatype: DATATYPE_BOLD, datatype_tags: [] }],
            outputs: [
                {
                    id: 'out',
                    datatype: DATATYPE_BOLD,
                    datatype_tags: ['base'],
                    datatype_tags_pass: 'src',
                },
            ],
        });
        const consumerApp = makeApp({
            id: 'app-consumer',
            inputs: [{ id: 'in', datatype: DATATYPE_BOLD, datatype_tags: ['base', 'from-input'] }],
            outputs: [],
        });

        const producer = makeRule({
            id: 'producer',
            app: producerApp,
            extraDatatypeTags: {
                src: ['from-input'],
            },
        });
        const consumer = makeRule({ id: 'consumer', app: consumerApp });

        const graph = buildPipelineGraph([producer, consumer], makePipelines([]));

        expect(graph.edges).toHaveLength(1);
        expect(graph.edges[0].ioLinks[0].sourceCandidates[0].datatypeTags).toEqual(['base', 'from-input']);
        expect(graph.edges[0].ioLinks[0].sourceCandidates[0].datatypeTagsPass).toBe('src');
    });

    it('does not link when annotation input_tags fail to match output_tags', () => {
        const { producerApp, consumerApp } = makeSimpleProducerConsumerApps();
        const producer = makeRule({
            id: 'producer',
            app: producerApp,
            outputTags: { out: ['subject=01'] },
        });
        const consumer = makeRule({
            id: 'consumer',
            app: consumerApp,
            inputTags: { in: ['subject=02'] },
        });

        const graph = buildPipelineGraph([producer, consumer], makePipelines([]));

        expect(graph.edges).toEqual([]);
    });

    it('links when annotation input_tags match output_tags', () => {
        const { producerApp, consumerApp } = makeSimpleProducerConsumerApps();
        const producer = makeRule({
            id: 'producer',
            app: producerApp,
            outputTags: { out: ['subject=01'] },
        });
        const consumer = makeRule({
            id: 'consumer',
            app: consumerApp,
            inputTags: { in: ['subject=01'] },
        });

        const graph = buildPipelineGraph([producer, consumer], makePipelines([]));

        expect(graph.edges).toHaveLength(1);
    });

    it('skips inputs with input_project_override', () => {
        const { producerApp, consumerApp } = makeSimpleProducerConsumerApps();
        const producer = makeRule({ id: 'producer', app: producerApp });
        const consumer = makeRule({
            id: 'consumer',
            app: consumerApp,
            inputProjectOverride: { in: 'other-project' },
        });

        const graph = buildPipelineGraph([producer, consumer], makePipelines([]));

        expect(graph.edges).toEqual([]);
    });

    it('marks inputIgnored when input_selection is ignore', () => {
        const { producerApp, consumerApp } = makeSimpleProducerConsumerApps();
        const producer = makeRule({ id: 'producer', app: producerApp });
        const consumer = makeRule({
            id: 'consumer',
            app: consumerApp,
            inputSelection: { in: 'ignore' },
        });

        const graph = buildPipelineGraph([producer, consumer], makePipelines([]));

        expect(graph.edges).toHaveLength(1);
        expect(graph.edges[0].ioLinks[0].inputIgnored).toBe(true);
    });

    it('aggregates multiple output candidates onto one ioLink and merges ioLinks on one edge', () => {
        const producerApp = makeApp({
            id: 'app-producer',
            outputs: [
                { id: 'out-a', datatype: DATATYPE_T1, datatype_tags: [] },
                { id: 'out-b', datatype: DATATYPE_T1, datatype_tags: [] },
            ],
        });
        const consumerApp = makeApp({
            id: 'app-consumer',
            inputs: [
                { id: 'in-1', datatype: DATATYPE_T1, datatype_tags: [] },
                { id: 'in-2', datatype: DATATYPE_T1, datatype_tags: [] },
            ],
        });

        const graph = buildPipelineGraph(
            [makeRule({ id: 'producer', app: producerApp }), makeRule({ id: 'consumer', app: consumerApp })],
            makePipelines([])
        );

        expect(graph.edges).toHaveLength(1);
        expect(graph.edges[0].ioLinks).toHaveLength(2);
        expect(graph.edges[0].ioLinks[0].sourceCandidates.map((candidate) => candidate.sourceOutputId)).toEqual([
            'out-a',
            'out-b',
        ]);
        expect(graph.edges[0].ioLinks[1].sourceCandidates.map((candidate) => candidate.sourceOutputId)).toEqual([
            'out-a',
            'out-b',
        ]);
    });

    it('marks shouldArchive when archive config enables the source output', () => {
        const { producerApp, consumerApp } = makeSimpleProducerConsumerApps();
        const producer = makeRule({
            id: 'producer',
            app: producerApp,
            archive: { out: { do: true } },
        });
        const consumer = makeRule({ id: 'consumer', app: consumerApp });

        const graph = buildPipelineGraph([producer, consumer], makePipelines([]));

        expect(graph.edges[0].ioLinks[0].sourceCandidates[0].shouldArchive).toBe(true);
    });

    it('resolves datatype ids from populated datatype objects', () => {
        const producerApp = makeApp({
            id: 'app-producer',
            outputs: [
                {
                    id: 'out',
                    datatype: { _id: DATATYPE_T1, name: 't1' } as never,
                    datatype_tags: [],
                },
            ],
        });
        const consumerApp = makeApp({
            id: 'app-consumer',
            inputs: [
                {
                    id: 'in',
                    datatype: { _id: DATATYPE_T1, name: 't1' } as never,
                    datatype_tags: [],
                },
            ],
        });

        const graph = buildPipelineGraph(
            [makeRule({ id: 'producer', app: producerApp }), makeRule({ id: 'consumer', app: consumerApp })],
            makePipelines([])
        );

        expect(graph.edges).toHaveLength(1);
        expect(graph.edges[0].ioLinks[0].datatypeId).toBe(DATATYPE_T1);
    });

    it('preserves group color from pipelines', () => {
        const { producerApp } = makeSimpleProducerConsumerApps();
        const rule = makeRule({ id: 'rule-1', app: producerApp });

        const graph = buildPipelineGraph(
            [rule],
            makePipelines([pipelineGroup('group-1', 'Colored', [pipelineItemRule('rule-1')], { color: '#ff00aa' })])
        );

        expect(graph.groups[0].color).toBe('#ff00aa');
    });

    it('skips top-level pipeline items that omit type (even if they look like groups)', () => {
        // isPipelineGroup would accept these, but organizeRulesIntoGroups first requires
        // type === 'group' | 'rule', so legacy typeless groups are ignored today.
        const { producerApp } = makeSimpleProducerConsumerApps();
        const rule = makeRule({ id: 'rule-1', app: producerApp });

        const graph = buildPipelineGraph(
            [rule],
            makePipelines([
                {
                    id: 'legacy-group',
                    name: 'Legacy',
                    items: [pipelineItemRule('rule-1')],
                    open: true,
                } as never,
            ])
        );

        expect(graph.groups).toEqual([]);
        expect(graph.nodes[0].groupId).toBeUndefined();
        expect(graph.listEntries).toEqual([{ type: 'rule', ruleId: 'rule-1' }]);
    });

    it('sets node active/appId from the rule', () => {
        const { producerApp } = makeSimpleProducerConsumerApps();
        const rule = makeRule({ id: 'rule-1', app: producerApp, active: true });

        const graph = buildPipelineGraph([rule], makePipelines([]));

        expect(graph.nodes[0]).toEqual({
            id: 'rule-1',
            ruleId: 'rule-1',
            appId: 'app-producer',
            active: true,
            groupId: undefined,
            groupName: undefined,
        });
    });
});
