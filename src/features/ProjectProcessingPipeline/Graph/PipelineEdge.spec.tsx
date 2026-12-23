import { render } from '@testing-library/react';
import type { CSSProperties } from 'react';
import type { EdgeProps } from 'reactflow';
import { describe, expect, it, vi } from 'vitest';
import type { IPipelineEdgeData } from '@/domains/pipeline/PipelineGraph.model';
import PipelineEdge from './PipelineEdge';

const edgeStyles: CSSProperties[] = [];

vi.mock('reactflow', () => ({
    BaseEdge: ({ style }: { style: CSSProperties }) => {
        edgeStyles.push(style);
        return null;
    },
    EdgeLabelRenderer: () => null,
}));

const drawnStyle = (liveConnectionCount: number, style?: CSSProperties) => {
    render(
        <PipelineEdge
            {...({
                id: 'edge-1',
                sourceX: 0,
                sourceY: 0,
                targetX: 100,
                targetY: 100,
                style,
                data: { liveConnectionCount, connectionCount: 2 },
            } as unknown as EdgeProps<IPipelineEdgeData>)}
        />
    );
    return edgeStyles.at(-1);
};

describe('PipelineEdge style', () => {
    it('uses the caller style on a live edge, with defaults for what is missing', () => {
        expect(drawnStyle(1, { stroke: 'red', strokeWidth: 5, opacity: 0 })).toMatchObject({
            stroke: 'red',
            strokeWidth: 5,
            opacity: 0,
        });
        expect(drawnStyle(1)).toMatchObject({ stroke: '#1565c0', strokeWidth: 2.75, opacity: 0.9 });
    });

    it('mutes an edge with no live connections but keeps the caller opacity', () => {
        expect(drawnStyle(0, { stroke: 'red', strokeWidth: 5 })).toMatchObject({
            stroke: '#9e9e9e',
            strokeWidth: 2,
            opacity: 0.65,
        });
        expect(drawnStyle(0, { opacity: 0.2 })).toMatchObject({ opacity: 0.2 });
    });
});
