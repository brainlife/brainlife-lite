import { IProv } from '@/domains/dataset/useGetDatasetProvenance';
import { IDataset } from '@/domains/dataset/Dataset.model';
import { describe, expect, it } from 'vitest';
import { EProvenanceFlowchartSelected } from './DatasetProvenanceGraph.types';
import { createProvenanceGraph, createSimpleProvenanceGraph } from './DatasetProvenanceGraph.utils';

const prov = {
    nodes: [
        { idx: 0, type: 'task', service: 'brainlife/app-x', taskId: 't1', appId: 'a1' },
        { idx: 1, type: 'output', _taskId: 't1', outputId: 'o1', datatype: { id: 'd', name: 'dt' } },
    ],
    edges: [{ idx: 0, from: 0, to: 1 }],
} as unknown as IProv;
const dataset = { _id: 'ds1' } as IDataset;

describe('createProvenanceGraph', () => {
    it('makes every edge ignore the mouse', () => {
        const { edges } = createProvenanceGraph(prov, dataset, EProvenanceFlowchartSelected.DATASET);
        expect(edges.length).toBeGreaterThan(0);
        edges.forEach((edge) => {
            expect(edge.deletable).toBe(false);
            expect(edge.focusable).toBe(false);
            expect(edge.interactionWidth).toBe(0);
            expect(edge.style?.pointerEvents).toBe('none');
        });
    });
});

describe('createSimpleProvenanceGraph', () => {
    it('leaves edges clickable and selectable', () => {
        const { edges } = createSimpleProvenanceGraph(prov, dataset, EProvenanceFlowchartSelected.DATASET);
        edges.forEach((edge) => {
            expect(edge.deletable).toBeUndefined();
            expect(edge.style?.pointerEvents).toBeUndefined();
        });
    });
});
