import { Brain } from 'lucide-react';
import { Edge, MarkerType, Node, Position } from 'reactflow';
import { IReasoningStep } from '../contexts/AssistantContext.types';
import { PHASE_META } from './ReasoningPanel.consts';

export const NODE_W = 190;
const NODE_H = 72;
const BAND_PAD = 12;

export const stepNodeId = (step: IReasoningStep, index: number) => String(step.id ?? `step-${index}`);

export const phaseMeta = (step: IReasoningStep) =>
    PHASE_META[step.phase] ?? { label: step.phase, Icon: Brain, color: 'var(--mui-palette-text-disabled)' };

export const formatJson = (value: unknown) => {
    try {
        return JSON.stringify(value, null, 2);
    } catch {
        return String(value);
    }
};

export const formatElapsed = (seconds: number) => {
    if (!Number.isFinite(seconds)) return '';
    // round before choosing the unit, so 119.6 reads 2m 0s rather than 1m 60s
    const millis = Math.round(seconds * 1000);
    if (millis < 1000) return `${millis}ms`;
    const fixed = seconds.toFixed(2);
    if (Number(fixed) < 60) return `${fixed}s`;
    const total = Math.round(seconds);
    return `${Math.floor(total / 60)}m ${total % 60}s`;
};

const forwardsDataTo = (from: IReasoningStep, to: IReasoningStep) => {
    if (!from.tool_result || !to.tool_arguments) return false;
    const result = JSON.stringify(from.tool_result);
    return Object.values(to.tool_arguments).some((v) => {
        const s = typeof v === 'string' ? v : JSON.stringify(v);
        return !!s && s.length >= 6 && result.includes(s);
    });
};

const COL_GAP = 56;
const ROW_GAP = 24;
const BAND_HEADER = 26;

export function buildGraph(steps: IReasoningStep[], complete: boolean) {
    // one column per iteration, steps stacked in order within it
    const columns: number[][] = [];
    const columnOfIteration = new Map<number, number>();
    steps.forEach((step, i) => {
        let c = columnOfIteration.get(step.iteration);
        if (c === undefined) {
            c = columns.length;
            columnOfIteration.set(step.iteration, c);
            columns.push([]);
        }
        columns[c].push(i);
    });

    const grid: { col: number; row: number }[] = [];
    columns.forEach((idxs, col) => idxs.forEach((i, row) => (grid[i] = { col, row })));

    const nodes: Node[] = steps.map((step, i) => {
        const { col, row } = grid[i];
        const firstInColumn = row === 0;
        const lastInColumn = row === columns[col].length - 1;
        return {
            id: stepNodeId(step, i),
            type: 'stepNode',
            position: {
                x: col * (NODE_W + COL_GAP),
                y: BAND_HEADER + row * (NODE_H + ROW_GAP),
            },
            targetPosition: firstInColumn && col > 0 ? Position.Left : Position.Top,
            sourcePosition: lastInColumn && col < columns.length - 1 ? Position.Right : Position.Bottom,
            connectable: false,
            data: { step },
        };
    });

    const edges: Edge[] = [];
    for (let i = 0; i < steps.length - 1; i++) {
        edges.push({
            id: `chain-${i}`,
            source: stepNodeId(steps[i], i),
            target: stepNodeId(steps[i + 1], i + 1),
            animated: !complete && i === steps.length - 2,
            markerEnd: {
                type: MarkerType.ArrowClosed,
                width: 14,
                height: 14,
                color: 'var(--mui-palette-text-disabled)',
            },
            style: { stroke: 'var(--mui-palette-text-disabled)' },
        });
    }
    for (let j = 2; j < steps.length; j++) {
        for (let i = 0; i < j - 1; i++) {
            if (!forwardsDataTo(steps[i], steps[j])) continue;
            edges.push({
                id: `data-${i}-${j}`,
                source: stepNodeId(steps[i], i),
                target: stepNodeId(steps[j], j),
                label: 'data',
                labelStyle: { fill: 'var(--mui-palette-warning-main)', fontSize: 9 },
                labelBgStyle: { fill: 'var(--mui-palette-background-paper)' },
                markerEnd: {
                    type: MarkerType.ArrowClosed,
                    width: 14,
                    height: 14,
                    color: 'var(--mui-palette-warning-main)',
                },
                style: { stroke: 'var(--mui-palette-warning-main)', strokeDasharray: '4 3', opacity: 0.7 },
            });
        }
    }

    const bandNodes: Node[] = [...columnOfIteration.entries()].map(([iteration, col]) => ({
        id: `band-${iteration}`,
        type: 'iterationBand',
        position: { x: col * (NODE_W + COL_GAP) - BAND_PAD, y: 0 },
        zIndex: -1,
        draggable: false,
        selectable: false,
        connectable: false,
        style: { pointerEvents: 'none' as const },
        data: {
            iteration,
            width: NODE_W + BAND_PAD * 2,
            height: BAND_HEADER + columns[col].length * (NODE_H + ROW_GAP) - ROW_GAP + BAND_PAD,
            odd: col % 2 === 1,
        },
    }));

    return { nodes: [...bandNodes, ...nodes], edges };
}
