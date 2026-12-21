import type { Node } from 'reactflow';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PipelineGraph, PipelineGraphEdge, PipelineGraphIoLink } from '@/domains/pipeline/PipelineGraph.model';
import {
    buildAndAggregateCanvasGraph,
    focusSelectedNode,
    getNodeAbsolutePosition,
    pipelineGraphToCanvas,
} from './usePipelineGraph.canvas';
import {
    APP_NODE_HEIGHT,
    APP_NODE_WIDTH,
    getCanvasNodeGroupId,
    getCanvasNodeRuleId,
    PIPELINE_APP_NODE_TYPE,
    PIPELINE_GROUP_NODE_TYPE,
} from '@/features/ProjectProcessingPipeline/Graph/pipelineGraph.defs';
import {
    makeApp,
    makeGraphEdge,
    makeGraphNode,
    makeIoLink,
    makeRule,
    makeSimpleProducerConsumerApps,
} from '@/features/ProjectProcessingPipeline/Graph/pipelineGraph.testFixtures';

function link(
    partial: Partial<PipelineGraphIoLink> & Pick<PipelineGraphIoLink, 'sourceRuleId' | 'targetRuleId'>
): PipelineGraphIoLink {
    return makeIoLink({
        targetInputId: 'in',
        datatypeId: 'dt',
        ...partial,
    });
}

function graphWith(overrides: Partial<PipelineGraph>): PipelineGraph {
    return {
        nodes: [],
        edges: [],
        groups: [],
        listEntries: [],
        ...overrides,
    };
}

describe('buildAndAggregateCanvasGraph', () => {
    it('returns empty collections for an empty pipeline graph', () => {
        expect(buildAndAggregateCanvasGraph(graphWith({}), new Set())).toEqual({
            canvasNodes: [],
            collapsedGroupNodes: [],
            expandedGroupNodes: [],
            canvasEdges: [],
        });
    });

    it('merges free-floating rules that share an appId into one canvas node', () => {
        const nodes = [
            makeGraphNode({ id: 'r1', ruleId: 'r1', appId: 'app-a', active: true }),
            makeGraphNode({ id: 'r2', ruleId: 'r2', appId: 'app-a', active: false }),
            makeGraphNode({ id: 'r3', ruleId: 'r3', appId: 'app-b', active: false }),
        ];

        const canvas = buildAndAggregateCanvasGraph(graphWith({ nodes }), new Set());

        expect(canvas.canvasNodes).toHaveLength(2);
        const merged = canvas.canvasNodes.find((node) => node.appId === 'app-a');
        expect(merged).toMatchObject({
            id: getCanvasNodeRuleId(nodes[0]),
            active: true,
            ruleIds: ['r1', 'r2'],
        });
        expect(canvas.canvasNodes.find((node) => node.appId === 'app-b')?.ruleIds).toEqual(['r3']);
    });

    it('places empty and collapsed groups in collapsedGroupNodes and omits their nested app nodes', () => {
        const nodes = [
            makeGraphNode({
                id: 'r1',
                ruleId: 'r1',
                appId: 'app-a',
                groupId: 'g1',
                groupName: 'G1',
                active: true,
            }),
        ];
        const groups = [
            { id: 'g1', name: 'G1', ruleIds: ['r1'] },
            { id: 'g-empty', name: 'Empty', ruleIds: [] },
        ];

        const canvas = buildAndAggregateCanvasGraph(graphWith({ nodes, groups }), new Set());

        expect(canvas.expandedGroupNodes).toEqual([]);
        expect(canvas.collapsedGroupNodes.map((group) => group.groupId)).toEqual(['g1', 'g-empty']);
        expect(canvas.collapsedGroupNodes[0].activeCount).toBe(1);
        expect(canvas.canvasNodes).toEqual([]);
    });

    it('exposes nested app nodes for expanded groups and counts active rules', () => {
        const nodes = [
            makeGraphNode({
                id: 'r1',
                ruleId: 'r1',
                appId: 'app-a',
                groupId: 'g1',
                groupName: 'G1',
                active: true,
            }),
            makeGraphNode({
                id: 'r2',
                ruleId: 'r2',
                appId: 'app-b',
                groupId: 'g1',
                groupName: 'G1',
                active: false,
            }),
        ];
        const groups = [{ id: 'g1', name: 'G1', ruleIds: ['r1', 'r2'], color: '#123456' }];

        const canvas = buildAndAggregateCanvasGraph(graphWith({ nodes, groups }), new Set(['g1']));

        expect(canvas.collapsedGroupNodes).toEqual([]);
        expect(canvas.expandedGroupNodes).toEqual([
            expect.objectContaining({
                id: getCanvasNodeGroupId('g1'),
                groupId: 'g1',
                ruleIds: ['r1', 'r2'],
                activeCount: 1,
                color: '#123456',
            }),
        ]);
        expect(canvas.canvasNodes).toHaveLength(2);
        expect(canvas.canvasNodes.map((node) => node.id).sort()).toEqual(
            [getCanvasNodeRuleId(nodes[0]), getCanvasNodeRuleId(nodes[1])].sort()
        );
    });

    it('hides intra-group edges when the group is collapsed and shows them when expanded', () => {
        const nodes = [
            makeGraphNode({ id: 'r1', ruleId: 'r1', appId: 'app-a', groupId: 'g1', groupName: 'G1' }),
            makeGraphNode({ id: 'r2', ruleId: 'r2', appId: 'app-b', groupId: 'g1', groupName: 'G1' }),
        ];
        const groups = [{ id: 'g1', name: 'G1', ruleIds: ['r1', 'r2'] }];
        const edges = [makeGraphEdge('r1', 'r2', [link({ sourceRuleId: 'r1', targetRuleId: 'r2' })])];

        const collapsed = buildAndAggregateCanvasGraph(graphWith({ nodes, groups, edges }), new Set());
        expect(collapsed.canvasEdges).toEqual([]);

        const expanded = buildAndAggregateCanvasGraph(graphWith({ nodes, groups, edges }), new Set(['g1']));
        expect(expanded.canvasEdges).toHaveLength(1);
        expect(expanded.canvasEdges[0]).toMatchObject({
            sourceNodeId: getCanvasNodeRuleId(nodes[0]),
            targetNodeId: getCanvasNodeRuleId(nodes[1]),
        });
    });

    it('routes inter-group edges between group containers (collapsed or expanded)', () => {
        const nodes = [
            makeGraphNode({ id: 'r1', ruleId: 'r1', appId: 'app-a', groupId: 'g1', groupName: 'G1' }),
            makeGraphNode({ id: 'r2', ruleId: 'r2', appId: 'app-b', groupId: 'g2', groupName: 'G2' }),
        ];
        const groups = [
            { id: 'g1', name: 'G1', ruleIds: ['r1'] },
            { id: 'g2', name: 'G2', ruleIds: ['r2'] },
        ];
        const edges = [makeGraphEdge('r1', 'r2', [link({ sourceRuleId: 'r1', targetRuleId: 'r2' })])];

        const collapsed = buildAndAggregateCanvasGraph(graphWith({ nodes, groups, edges }), new Set());
        expect(collapsed.canvasEdges).toEqual([
            expect.objectContaining({
                sourceNodeId: getCanvasNodeGroupId('g1'),
                targetNodeId: getCanvasNodeGroupId('g2'),
            }),
        ]);

        const expanded = buildAndAggregateCanvasGraph(graphWith({ nodes, groups, edges }), new Set(['g1', 'g2']));
        expect(expanded.canvasEdges).toEqual([
            expect.objectContaining({
                sourceNodeId: getCanvasNodeGroupId('g1'),
                targetNodeId: getCanvasNodeGroupId('g2'),
            }),
        ]);
    });

    it('connects free-floating app nodes to group containers', () => {
        const nodes = [
            makeGraphNode({ id: 'free', ruleId: 'free', appId: 'app-free' }),
            makeGraphNode({ id: 'grouped', ruleId: 'grouped', appId: 'app-g', groupId: 'g1', groupName: 'G1' }),
        ];
        const groups = [{ id: 'g1', name: 'G1', ruleIds: ['grouped'] }];
        const edges = [makeGraphEdge('free', 'grouped', [link({ sourceRuleId: 'free', targetRuleId: 'grouped' })])];

        const canvas = buildAndAggregateCanvasGraph(graphWith({ nodes, groups, edges }), new Set());

        expect(canvas.canvasEdges).toEqual([
            expect.objectContaining({
                sourceNodeId: getCanvasNodeRuleId(nodes[0]),
                targetNodeId: getCanvasNodeGroupId('g1'),
            }),
        ]);
    });

    it('merges multiple logical edges into one canvas edge and skips self-loops after merge', () => {
        const nodes = [
            makeGraphNode({ id: 'r1', ruleId: 'r1', appId: 'app-a' }),
            makeGraphNode({ id: 'r2', ruleId: 'r2', appId: 'app-a' }),
            makeGraphNode({ id: 'r3', ruleId: 'r3', appId: 'app-b' }),
        ];
        const edges = [
            makeGraphEdge('r1', 'r3', [link({ sourceRuleId: 'r1', targetRuleId: 'r3', targetInputId: 'in-1' })]),
            makeGraphEdge('r2', 'r3', [link({ sourceRuleId: 'r2', targetRuleId: 'r3', targetInputId: 'in-2' })]),
            makeGraphEdge('r1', 'r2', [link({ sourceRuleId: 'r1', targetRuleId: 'r2' })]),
        ];

        const canvas = buildAndAggregateCanvasGraph(graphWith({ nodes, edges }), new Set());

        const freeToB = canvas.canvasEdges.find((edge) => edge.targetNodeId === getCanvasNodeRuleId(nodes[2]));
        expect(freeToB?.ioLinks).toHaveLength(2);
        // Both endpoints collapse to the same free-floating app_a node → self-loop dropped
        expect(canvas.canvasEdges.some((edge) => edge.sourceNodeId === edge.targetNodeId)).toBe(false);
        expect(canvas.canvasEdges).toHaveLength(1);
    });
});

describe('getNodeAbsolutePosition', () => {
    it('returns null when the node is missing', () => {
        expect(getNodeAbsolutePosition('missing', () => undefined)).toBeNull();
    });

    it('prefers positionAbsolute when present', () => {
        const getNode = (id: string): Node | undefined =>
            id === 'n1'
                ? ({
                      id: 'n1',
                      position: { x: 1, y: 2 },
                      positionAbsolute: { x: 100, y: 200 },
                      data: {},
                  } as Node)
                : undefined;

        expect(getNodeAbsolutePosition('n1', getNode)).toEqual({ x: 100, y: 200 });
    });

    it('walks parentId chain when positionAbsolute is absent', () => {
        const nodes: Record<string, Node> = {
            child: { id: 'child', position: { x: 10, y: 20 }, parentId: 'parent', data: {} } as Node,
            parent: { id: 'parent', position: { x: 100, y: 200 }, parentId: 'root', data: {} } as Node,
            root: { id: 'root', position: { x: 1000, y: 2000 }, data: {} } as Node,
        };

        expect(getNodeAbsolutePosition('child', (id) => nodes[id])).toEqual({ x: 1110, y: 2220 });
    });
});

describe('focusSelectedNode', () => {
    it('returns false when the node is missing', () => {
        const setCenter = vi.fn();
        expect(focusSelectedNode('missing', () => undefined, setCenter)).toBe(false);
        expect(setCenter).not.toHaveBeenCalled();
    });

    it('centers on the node midpoint with default dimensions', () => {
        const setCenter = vi.fn();
        const getNode = (): Node =>
            ({
                id: 'n1',
                position: { x: 40, y: 60 },
                data: {},
            }) as Node;

        expect(focusSelectedNode('n1', getNode, setCenter)).toBe(true);
        expect(setCenter).toHaveBeenCalledWith(40 + APP_NODE_WIDTH / 2, 60 + APP_NODE_HEIGHT / 2, {
            zoom: 0.6,
            duration: 500,
        });
    });

    it('uses the node width/height when present', () => {
        const setCenter = vi.fn();
        const getNode = (): Node =>
            ({
                id: 'n1',
                position: { x: 0, y: 0 },
                width: 200,
                height: 100,
                data: {},
            }) as Node;

        focusSelectedNode('n1', getNode, setCenter);
        expect(setCenter).toHaveBeenCalledWith(100, 50, expect.any(Object));
    });
});

describe('pipelineGraphToCanvas', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('returns empty nodes/edges for an empty graph', async () => {
        await expect(pipelineGraphToCanvas(graphWith({}), new Map(), new Set())).resolves.toEqual({
            nodes: [],
            edges: [],
        });
    });

    it('lays out free-floating producer→consumer edges and attaches handles', async () => {
        const { producerApp, consumerApp } = makeSimpleProducerConsumerApps();
        const producer = makeRule({ id: 'producer', app: producerApp, active: true, archive: { out: { do: true } } });
        const consumer = makeRule({ id: 'consumer', app: consumerApp, active: true });
        const nodes = [
            makeGraphNode({ id: 'producer', ruleId: 'producer', appId: producerApp._id, active: true }),
            makeGraphNode({ id: 'consumer', ruleId: 'consumer', appId: consumerApp._id, active: true }),
        ];
        const edges: PipelineGraphEdge[] = [
            makeGraphEdge('producer', 'consumer', [
                link({
                    sourceRuleId: 'producer',
                    targetRuleId: 'consumer',
                    sourceRuleActive: true,
                    targetRuleActive: true,
                    sourceCandidates: [{ sourceOutputId: 'out', datatypeTags: [], shouldArchive: true }],
                }),
            ]),
        ];

        const result = await pipelineGraphToCanvas(
            graphWith({ nodes, edges }),
            new Map([
                ['producer', producer],
                ['consumer', consumer],
            ]),
            new Set()
        );

        expect(result.nodes).toHaveLength(2);
        expect(result.nodes.every((node) => node.type === PIPELINE_APP_NODE_TYPE)).toBe(true);
        expect(result.edges).toHaveLength(1);
        expect(result.edges[0].style?.stroke).not.toBe('#9e9e9e');
        expect(result.edges[0].style?.strokeDasharray).toBeUndefined();
        expect(result.nodes.every((node) => Array.isArray(node.data.handles) && node.data.handles.length > 0)).toBe(
            true
        );
    });

    it('styles muted edges when connections are not live', async () => {
        const { producerApp, consumerApp } = makeSimpleProducerConsumerApps();
        const producer = makeRule({ id: 'producer', app: producerApp });
        const consumer = makeRule({ id: 'consumer', app: consumerApp });
        const nodes = [
            makeGraphNode({ id: 'producer', ruleId: 'producer', appId: producerApp._id }),
            makeGraphNode({ id: 'consumer', ruleId: 'consumer', appId: consumerApp._id }),
        ];
        const edges = [
            makeGraphEdge('producer', 'consumer', [link({ sourceRuleId: 'producer', targetRuleId: 'consumer' })]),
        ];

        const result = await pipelineGraphToCanvas(
            graphWith({ nodes, edges }),
            new Map([
                ['producer', producer],
                ['consumer', consumer],
            ]),
            new Set()
        );

        expect(result.edges[0].style).toMatchObject({
            stroke: '#9e9e9e',
            strokeDasharray: '8 6',
            opacity: 0.55,
        });
    });

    it('drops one edge from a 2-cycle so the laid-out graph stays acyclic', async () => {
        const appA = makeApp({ id: 'app-a', name: 'A', inputs: [], outputs: [] });
        const appB = makeApp({ id: 'app-b', name: 'B', inputs: [], outputs: [] });
        const ruleA = makeRule({ id: 'a', app: appA });
        const ruleB = makeRule({ id: 'b', app: appB });
        const nodes = [
            makeGraphNode({ id: 'a', ruleId: 'a', appId: 'app-a' }),
            makeGraphNode({ id: 'b', ruleId: 'b', appId: 'app-b' }),
        ];
        const edges = [
            makeGraphEdge('a', 'b', [link({ sourceRuleId: 'a', targetRuleId: 'b' })]),
            makeGraphEdge('b', 'a', [link({ sourceRuleId: 'b', targetRuleId: 'a' })]),
        ];

        const result = await pipelineGraphToCanvas(
            graphWith({ nodes, edges }),
            new Map([
                ['a', ruleA],
                ['b', ruleB],
            ]),
            new Set()
        );

        expect(result.edges).toHaveLength(1);
        expect(['app_app-a->app_app-b', 'app_app-b->app_app-a']).toContain(result.edges[0].id);
    });

    it('wires onToggleGroupExpanded onto collapsed and expanded group nodes', async () => {
        const { producerApp } = makeSimpleProducerConsumerApps();
        const rule = makeRule({ id: 'r1', app: producerApp });
        const nodes = [
            makeGraphNode({
                id: 'r1',
                ruleId: 'r1',
                appId: producerApp._id,
                groupId: 'g1',
                groupName: 'G1',
            }),
        ];
        const groups = [{ id: 'g1', name: 'G1', ruleIds: ['r1'] }];
        const onToggle = vi.fn();

        const collapsed = await pipelineGraphToCanvas(
            graphWith({ nodes, groups }),
            new Map([['r1', rule]]),
            new Set(),
            { onToggleGroupExpanded: onToggle }
        );
        expect(collapsed.nodes).toHaveLength(1);
        expect(collapsed.nodes[0].type).toBe(PIPELINE_GROUP_NODE_TYPE);
        collapsed.nodes[0].data.onToggleExpanded?.();
        expect(onToggle).toHaveBeenCalledWith('g1');

        const expanded = await pipelineGraphToCanvas(
            graphWith({ nodes, groups }),
            new Map([['r1', rule]]),
            new Set(['g1']),
            { onToggleGroupExpanded: onToggle }
        );
        const groupNode = expanded.nodes.find((node) => node.type === PIPELINE_GROUP_NODE_TYPE);
        const appNode = expanded.nodes.find((node) => node.type === PIPELINE_APP_NODE_TYPE);
        expect(groupNode?.data.expanded).toBe(true);
        expect(appNode?.parentId).toBe(getCanvasNodeGroupId('g1'));
        expect((groupNode?.style?.width as number) ?? 0).toBeGreaterThanOrEqual(560);
    });
});
