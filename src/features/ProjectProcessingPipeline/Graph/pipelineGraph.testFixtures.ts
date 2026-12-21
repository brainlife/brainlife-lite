import type { IApp } from '@/domains/app/App.model';
import type { IRule } from '@/domains/rule/Rule.model';
import type { IProjectPipeline, IProjectPipelineGroup, IProjectPipelineGroupItem } from '@/domains/rule/Pipeline.model';
import type {
    PipelineCanvasGraph,
    PipelineGraph,
    PipelineGraphEdge,
    PipelineGraphIoLink,
    PipelineGraphNode,
} from '@/domains/pipeline/PipelineGraph.model';

export const DATATYPE_T1 = '58c33bcee13a50849b25879a';
export const DATATYPE_BOLD = '59b685a08e5d38b0b331ddc5';
export const DATATYPE_FREESURFER = '58cb22c8e13a50849b25882e';
export const DATATYPE_TIMESERIES = '604a4553ebfe4559de3af944';

type MakeAppArgs = {
    id: string;
    name?: string;
    inputs?: IApp['inputs'];
    outputs?: IApp['outputs'];
};

export function makeApp({ id, name, inputs = [], outputs = [] }: MakeAppArgs): IApp {
    return {
        _id: id,
        name: name ?? `App ${id}`,
        inputs,
        outputs,
    } as IApp;
}

type MakeRuleArgs = {
    id: string;
    app: IApp;
    active?: boolean;
    removed?: boolean;
    createDate?: string;
    extraDatatypeTags?: IRule['extra_datatype_tags'];
    inputSelection?: IRule['input_selection'];
    inputProjectOverride?: IRule['input_project_override'];
    inputTags?: IRule['input_tags'];
    outputTags?: IRule['output_tags'];
    archive?: IRule['archive'];
    name?: string;
};

export function makeRule({
    id,
    app,
    active = false,
    removed = false,
    createDate = '2026-01-01T00:00:00.000Z',
    extraDatatypeTags,
    inputSelection,
    inputProjectOverride,
    inputTags,
    outputTags,
    archive,
    name,
}: MakeRuleArgs): IRule {
    return {
        _id: id,
        app,
        active,
        removed,
        create_date: createDate,
        name,
        extra_datatype_tags: extraDatatypeTags,
        input_selection: inputSelection,
        input_project_override: inputProjectOverride,
        input_tags: inputTags,
        output_tags: outputTags,
        archive,
    };
}

export function pipelineItemRule(ruleId: string, id = `item-${ruleId}`): IProjectPipelineGroupItem {
    return { type: 'rule', ruleId, id };
}

export function pipelineGroup(
    id: string,
    name: string,
    // Nested groups are supported at runtime; the model types items as rule-only.
    items: (IProjectPipelineGroup | IProjectPipelineGroupItem)[] = [],
    extras: Partial<IProjectPipelineGroup> = {}
): IProjectPipelineGroup {
    return {
        type: 'group',
        id,
        name,
        items: items as IProjectPipelineGroupItem[],
        open: true,
        ...extras,
    };
}

export function makePipelines(items: (IProjectPipelineGroup | IProjectPipelineGroupItem)[]): IProjectPipeline {
    return { type: 'group', name: '', open: true, items };
}

/** Minimal producer→consumer pair sharing one datatype (no tag constraints). */
export function makeSimpleProducerConsumerApps() {
    const producerApp = makeApp({
        id: 'app-producer',
        name: 'Producer',
        inputs: [{ id: 'in', datatype: DATATYPE_T1, datatype_tags: [] }],
        outputs: [{ id: 'out', datatype: DATATYPE_T1, datatype_tags: [] }],
    });
    const consumerApp = makeApp({
        id: 'app-consumer',
        name: 'Consumer',
        inputs: [{ id: 'in', datatype: DATATYPE_T1, datatype_tags: [] }],
        outputs: [{ id: 'out', datatype: DATATYPE_FREESURFER, datatype_tags: [] }],
    });
    return { producerApp, consumerApp };
}

export function makeGraphNode(
    partial: Partial<PipelineGraphNode> & Pick<PipelineGraphNode, 'id' | 'ruleId' | 'appId'>
): PipelineGraphNode {
    return {
        active: false,
        ...partial,
    };
}

export function makeIoLink(
    partial: Partial<PipelineGraphIoLink> &
        Pick<PipelineGraphIoLink, 'sourceRuleId' | 'targetRuleId' | 'targetInputId' | 'datatypeId'>
): PipelineGraphIoLink {
    return {
        sourceRuleActive: false,
        targetRuleActive: false,
        sourceCandidates: [{ sourceOutputId: 'out', datatypeTags: [], shouldArchive: false }],
        ...partial,
    };
}

export function makeGraphEdge(
    sourceNodeId: string,
    targetNodeId: string,
    ioLinks: PipelineGraphIoLink[] = []
): PipelineGraphEdge {
    return {
        id: `${sourceNodeId}->${targetNodeId}`,
        sourceNodeId,
        targetNodeId,
        ioLinks,
    };
}

export function emptyPipelineGraph(overrides: Partial<PipelineGraph> = {}): PipelineGraph {
    return {
        nodes: [],
        edges: [],
        groups: [],
        listEntries: [],
        ...overrides,
    };
}

export function emptyCanvasGraph(overrides: Partial<PipelineCanvasGraph> = {}): PipelineCanvasGraph {
    return {
        canvasNodes: [],
        collapsedGroupNodes: [],
        expandedGroupNodes: [],
        canvasEdges: [],
        ...overrides,
    };
}
