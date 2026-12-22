import type { ElkNode } from 'elkjs/lib/elk.bundled.js';
import { describe, expect, it } from 'vitest';
import type { PipelineCanvasGraph } from '@/domains/pipeline/PipelineGraph.model';
import {
    APP_NODE_HEIGHT,
    APP_NODE_WIDTH,
    GROUP_NODE_HEIGHT,
    GROUP_NODE_WIDTH,
    getCanvasNodeGroupId,
    getCanvasNodeRuleId,
} from './pipelineGraph.defs';
import {
    EXPANDED_GROUP_MIN_HEIGHT,
    EXPANDED_GROUP_MIN_WIDTH,
    collectElkBendPoints,
    collectHandles,
    inputPortId,
    isInputPort,
    isOutputPort,
    layoutElkGraph,
    outputPortId,
} from './pipelineGraph.elk';
import { emptyCanvasGraph, makeGraphEdge, makeGraphNode, makeIoLink } from './pipelineGraph.testFixtures';

describe('port id helpers', () => {
    it('builds and detects input/output port ids', () => {
        const inId = inputPortId('node-a', 'a->b');
        const outId = outputPortId('node-a', 'a->b');

        expect(inId).toBe('node-a:in:a->b');
        expect(outId).toBe('node-a:out:a->b');
        expect(isInputPort(inId)).toBe(true);
        expect(isOutputPort(inId)).toBe(false);
        expect(isOutputPort(outId)).toBe(true);
        expect(isInputPort(outId)).toBe(false);
        expect(isInputPort('node-a:input')).toBe(false);
        expect(isOutputPort('node-a:output')).toBe(false);
    });
});

describe('collectElkBendPoints', () => {
    it('translates nested bend points into root coordinates and omits start/end', () => {
        const layouted: ElkNode = {
            id: 'root',
            children: [
                {
                    id: 'group',
                    x: 100,
                    y: 50,
                    edges: [
                        {
                            id: 'inner-edge',
                            sources: [],
                            targets: [],
                            sections: [
                                {
                                    id: 'inner-section',
                                    startPoint: { x: 0, y: 0 },
                                    endPoint: { x: 40, y: 40 },
                                    bendPoints: [
                                        { x: 10, y: 5 },
                                        { x: 20, y: 15 },
                                    ],
                                },
                            ],
                        },
                    ],
                    children: [{ id: 'child', x: 10, y: 20 }],
                },
            ],
            edges: [
                {
                    id: 'root-edge',
                    sources: [],
                    targets: [],
                    sections: [
                        {
                            id: 'root-section',
                            startPoint: { x: 0, y: 0 },
                            endPoint: { x: 1, y: 1 },
                            bendPoints: [{ x: 7, y: 8 }],
                        },
                    ],
                },
            ],
        };

        const bends = collectElkBendPoints(layouted);

        expect(bends.get('root-edge')).toEqual([{ x: 7, y: 8 }]);
        // Offset = group (100,50); nested visit does not add child offsets to edges on the group
        expect(bends.get('inner-edge')).toEqual([
            { x: 110, y: 55 },
            { x: 120, y: 65 },
        ]);
    });

    it('returns empty bend arrays when sections have no bendPoints', () => {
        const layouted: ElkNode = {
            id: 'root',
            edges: [
                {
                    id: 'straight',
                    sources: [],
                    targets: [],
                    sections: [{ id: 'straight-section', startPoint: { x: 0, y: 0 }, endPoint: { x: 10, y: 10 } }],
                },
            ],
        };

        expect(collectElkBendPoints(layouted).get('straight')).toEqual([]);
    });
});

describe('collectHandles', () => {
    it('collects only :in: / :out: ports and skips default placeholder ports', () => {
        const layouted: ElkNode = {
            id: 'root',
            children: [
                {
                    id: 'app_a',
                    ports: [
                        { id: 'app_a:input', y: 10, height: 2 },
                        { id: 'app_a:in:e1', y: 40, height: 2 },
                        { id: 'app_a:out:e1', y: 80, height: 4 },
                        { id: 'app_a:output', y: 120, height: 2 },
                    ],
                    children: [
                        {
                            id: 'nested',
                            ports: [{ id: 'nested:in:inner', y: 6, height: 2 }],
                        },
                    ],
                },
            ],
        };

        const handles = collectHandles(layouted);

        expect(handles.get('app_a')).toEqual([
            { id: 'app_a:in:e1', type: 'target', top: 41 },
            { id: 'app_a:out:e1', type: 'source', top: 82 },
        ]);
        expect(handles.get('nested')).toEqual([{ id: 'nested:in:inner', type: 'target', top: 7 }]);
        expect(handles.has('root')).toBe(false);
    });
});

describe('layoutElkGraph', () => {
    it('layouts free-floating nodes with per-edge ports and root edges', async () => {
        const nodeA = makeGraphNode({ id: 'r1', ruleId: 'r1', appId: 'app-a' });
        const nodeB = makeGraphNode({ id: 'r2', ruleId: 'r2', appId: 'app-b' });
        const canvasNodeA = {
            id: getCanvasNodeRuleId(nodeA),
            appId: 'app-a',
            active: false,
            ruleIds: ['r1'],
        };
        const canvasNodeB = {
            id: getCanvasNodeRuleId(nodeB),
            appId: 'app-b',
            active: false,
            ruleIds: ['r2'],
        };
        const edge = makeGraphEdge(canvasNodeA.id, canvasNodeB.id, [
            makeIoLink({
                sourceRuleId: 'r1',
                targetRuleId: 'r2',
                targetInputId: 'in',
                datatypeId: 'dt',
            }),
        ]);
        const canvas: PipelineCanvasGraph = emptyCanvasGraph({
            canvasNodes: [canvasNodeA, canvasNodeB],
            canvasEdges: [edge],
        });

        const layouted = await layoutElkGraph(canvas);

        expect(layouted.id).toBe('root');
        expect(layouted.children).toHaveLength(2);
        layouted.children?.forEach((child) => {
            expect(child.width).toBe(APP_NODE_WIDTH);
            expect(child.height).toBe(APP_NODE_HEIGHT);
            expect(typeof child.x).toBe('number');
            expect(typeof child.y).toBe('number');
            const portIds = (child.ports ?? []).map((port) => port.id);
            expect(portIds.some((id) => id.includes(':in:') || id.includes(':out:'))).toBe(true);
        });
        expect(layouted.edges).toHaveLength(1);
        expect(layouted.edges?.[0].id).toBe(edge.id);
        expect(layouted.edges?.[0].sources).toEqual([outputPortId(canvasNodeA.id, edge.id)]);
        expect(layouted.edges?.[0].targets).toEqual([inputPortId(canvasNodeB.id, edge.id)]);
    });

    it('layouts collapsed groups as leaf nodes with group dimensions', async () => {
        const groupId = 'g1';
        const canvas: PipelineCanvasGraph = emptyCanvasGraph({
            collapsedGroupNodes: [
                {
                    id: getCanvasNodeGroupId(groupId),
                    groupId,
                    groupName: 'G1',
                    ruleIds: ['r1'],
                    activeCount: 0,
                },
            ],
        });

        const layouted = await layoutElkGraph(canvas);
        const groupNode = layouted.children?.find((child) => child.id === getCanvasNodeGroupId(groupId));

        expect(groupNode).toMatchObject({
            width: GROUP_NODE_WIDTH,
            height: GROUP_NODE_HEIGHT,
        });
        // No incident edges → default placeholder ports
        expect((groupNode?.ports ?? []).map((port) => port.id)).toEqual([
            `${getCanvasNodeGroupId(groupId)}:input`,
            `${getCanvasNodeGroupId(groupId)}:output`,
        ]);
    });

    it('nests app nodes and intra-group edges inside expanded group containers', async () => {
        const groupId = 'g1';
        const producer = makeGraphNode({
            id: 'r1',
            ruleId: 'r1',
            appId: 'app-a',
            groupId,
            groupName: 'G1',
        });
        const consumer = makeGraphNode({
            id: 'r2',
            ruleId: 'r2',
            appId: 'app-b',
            groupId,
            groupName: 'G1',
        });
        const canvasProducer = {
            id: getCanvasNodeRuleId(producer),
            appId: 'app-a',
            active: false,
            ruleIds: ['r1'],
            groupId,
            groupName: 'G1',
        };
        const canvasConsumer = {
            id: getCanvasNodeRuleId(consumer),
            appId: 'app-b',
            active: false,
            ruleIds: ['r2'],
            groupId,
            groupName: 'G1',
        };
        const edge = makeGraphEdge(canvasProducer.id, canvasConsumer.id, [
            makeIoLink({
                sourceRuleId: 'r1',
                targetRuleId: 'r2',
                targetInputId: 'in',
                datatypeId: 'dt',
            }),
        ]);

        const canvas: PipelineCanvasGraph = emptyCanvasGraph({
            canvasNodes: [canvasProducer, canvasConsumer],
            expandedGroupNodes: [
                {
                    id: getCanvasNodeGroupId(groupId),
                    groupId,
                    groupName: 'G1',
                    ruleIds: ['r1', 'r2'],
                    activeCount: 0,
                },
            ],
            canvasEdges: [edge],
        });

        const layouted = await layoutElkGraph(canvas);
        const container = layouted.children?.find((child) => child.id === getCanvasNodeGroupId(groupId));

        expect(container).toBeDefined();
        expect((container?.width ?? 0) >= EXPANDED_GROUP_MIN_WIDTH).toBe(true);
        expect((container?.height ?? 0) >= EXPANDED_GROUP_MIN_HEIGHT).toBe(true);
        expect(container?.children?.map((child) => child.id).sort()).toEqual(
            [canvasProducer.id, canvasConsumer.id].sort()
        );
        expect(container?.edges?.map((elkEdge) => elkEdge.id)).toEqual([edge.id]);
        // Intra-group edges live on the container, not the root
        expect(layouted.edges ?? []).toEqual([]);
    });

    it('keeps inter-group edges on the root even when groups are expanded', async () => {
        const source = {
            id: getCanvasNodeGroupId('g1'),
            groupId: 'g1',
            groupName: 'G1',
            ruleIds: ['r1'],
            activeCount: 0,
        };
        const target = {
            id: getCanvasNodeGroupId('g2'),
            groupId: 'g2',
            groupName: 'G2',
            ruleIds: ['r2'],
            activeCount: 0,
        };
        const edge = makeGraphEdge(source.id, target.id, [
            makeIoLink({
                sourceRuleId: 'r1',
                targetRuleId: 'r2',
                targetInputId: 'in',
                datatypeId: 'dt',
            }),
        ]);

        const layouted = await layoutElkGraph(
            emptyCanvasGraph({
                expandedGroupNodes: [source, target],
                canvasEdges: [edge],
            })
        );

        expect(layouted.edges?.map((elkEdge) => elkEdge.id)).toEqual([edge.id]);
        layouted.children?.forEach((child) => {
            expect(child.edges ?? []).toEqual([]);
        });
    });

    it('layouts an empty canvas graph as a root with no children', async () => {
        const layouted = await layoutElkGraph(emptyCanvasGraph());
        expect(layouted.id).toBe('root');
        expect(layouted.children ?? []).toEqual([]);
        expect(layouted.edges ?? []).toEqual([]);
    });
});
