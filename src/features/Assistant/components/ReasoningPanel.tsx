import { Box, Chip, Divider, Typography } from '@mui/material';
import { Brain, ClipboardList, Eye, Lightbulb, ListChecks, Sparkles, Wrench } from 'lucide-react';
import { useMemo } from 'react';
import ReactFlow, { Background, Edge, MarkerType, Node, Position } from 'reactflow';
import * as dagre from '@dagrejs/dagre';
import 'reactflow/dist/style.css';
import { EReactPhase, IReasoningMessageContent, IReasoningStep } from '../contexts/AssistantContext.types';

const PHASE_META: Record<EReactPhase, { label: string; Icon: typeof Brain; color: string }> = {
    [EReactPhase.PLANNING]: { label: 'Planning', Icon: ClipboardList, color: '#7dd3fc' },
    [EReactPhase.THOUGHT]: { label: 'Thought', Icon: Lightbulb, color: '#fcd34d' },
    [EReactPhase.TOOL_CONSIDERATION]: { label: 'Tool consideration', Icon: ListChecks, color: '#a5b4fc' },
    [EReactPhase.ACTION]: { label: 'Action', Icon: Wrench, color: '#93c5fd' },
    [EReactPhase.OBSERVATION]: { label: 'Observation', Icon: Eye, color: '#86efac' },
    [EReactPhase.FINAL_ANSWER]: { label: 'Final answer', Icon: Sparkles, color: '#86efac' },
};

const formatJson = (value: unknown) => {
    try {
        return JSON.stringify(value, null, 2);
    } catch {
        return String(value);
    }
};

const formatElapsed = (seconds: number) => {
    if (!Number.isFinite(seconds)) return '';
    if (seconds < 1) return `${Math.round(seconds * 1000)}ms`;
    if (seconds < 60) return `${seconds.toFixed(2)}s`;
    const mins = Math.floor(seconds / 60);
    const rem = seconds - mins * 60;
    return `${mins}m ${rem.toFixed(0)}s`;
};

const NODE_W = 190;
const NODE_H = 58;

const stepNodeId = (step: IReasoningStep, index: number) => String(step.id ?? `step-${index}`);

// ponytail: substring match (≥6 chars) flags forwarded data; refine if it over/under-links
const forwardsDataTo = (from: IReasoningStep, to: IReasoningStep) => {
    if (!from.tool_result || !to.tool_arguments) return false;
    const result = JSON.stringify(from.tool_result);
    return Object.values(to.tool_arguments).some((v) => {
        const s = typeof v === 'string' ? v : JSON.stringify(v);
        return !!s && s.length >= 6 && result.includes(s);
    });
};

function buildGraph(steps: IReasoningStep[], complete: boolean) {
    const g = new dagre.graphlib.Graph();
    g.setDefaultEdgeLabel(() => ({}));
    g.setGraph({ rankdir: 'TB', ranksep: 36, nodesep: 30 });

    const nodes: Node[] = steps.map((step, i) => {
        const meta = PHASE_META[step.phase] ?? { label: step.phase, Icon: Brain, color: '#a0aec0' };
        const id = stepNodeId(step, i);
        g.setNode(id, { width: NODE_W, height: NODE_H });
        return {
            id,
            position: { x: 0, y: 0 },
            targetPosition: Position.Top,
            sourcePosition: Position.Bottom,
            connectable: false,
            style: {
                width: NODE_W,
                padding: 8,
                borderRadius: 6,
                background: 'rgba(30, 33, 40, 0.95)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                borderLeft: `3px solid ${meta.color}`,
                cursor: 'pointer',
            },
            data: {
                label: (
                    <Box sx={{ textAlign: 'left' }}>
                        <Typography
                            sx={{
                                fontSize: '0.58rem',
                                fontWeight: 700,
                                color: meta.color,
                                letterSpacing: '0.04em',
                                textTransform: 'uppercase',
                            }}
                        >
                            {meta.label} · iter {step.iteration}
                        </Typography>
                        <Typography
                            sx={{
                                fontSize: '0.62rem',
                                color: '#e2e8f0',
                                lineHeight: 1.3,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                            }}
                        >
                            {step.tool_name ?? step.content}
                        </Typography>
                    </Box>
                ),
            },
        };
    });

    const edges: Edge[] = [];
    for (let i = 0; i < steps.length - 1; i++) {
        edges.push({
            id: `chain-${i}`,
            source: stepNodeId(steps[i], i),
            target: stepNodeId(steps[i + 1], i + 1),
            animated: !complete && i === steps.length - 2,
            markerEnd: { type: MarkerType.ArrowClosed, width: 14, height: 14, color: 'rgba(255,255,255,0.4)' },
            style: { stroke: 'rgba(255, 255, 255, 0.3)' },
        });
        g.setEdge(stepNodeId(steps[i], i), stepNodeId(steps[i + 1], i + 1));
    }
    for (let j = 2; j < steps.length; j++) {
        for (let i = 0; i < j - 1; i++) {
            if (!forwardsDataTo(steps[i], steps[j])) continue;
            edges.push({
                id: `data-${i}-${j}`,
                source: stepNodeId(steps[i], i),
                target: stepNodeId(steps[j], j),
                label: 'data',
                labelStyle: { fill: '#fcd34d', fontSize: 9 },
                labelBgStyle: { fill: 'rgba(0, 0, 0, 0.6)' },
                markerEnd: { type: MarkerType.ArrowClosed, width: 14, height: 14, color: '#fcd34d' },
                style: { stroke: '#fcd34d', strokeDasharray: '4 3', opacity: 0.7 },
            });
        }
    }

    dagre.layout(g);
    const layoutedNodes = nodes.map((n) => {
        const p = g.node(n.id);
        return { ...n, position: { x: p.x - NODE_W / 2, y: p.y - NODE_H / 2 } };
    });

    return { nodes: layoutedNodes, edges };
}

function ReasoningGraph({ steps, complete }: { steps: IReasoningStep[]; complete: boolean }) {
    const { nodes, edges } = useMemo(() => buildGraph(steps, complete), [steps, complete]);

    if (steps.length < 2) return null;

    return (
        <Box
            sx={{
                height: 280,
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: 1.5,
                backgroundColor: 'rgba(255, 255, 255, 0.02)',
            }}
        >
            <ReactFlow
                nodes={nodes}
                edges={edges}
                fitView
                minZoom={0.2}
                maxZoom={2}
                nodesConnectable={false}
                onNodeClick={(_, node) =>
                    document
                        .getElementById(`reasoning-step-${node.id}`)
                        ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                }
            >
                <Background gap={16} size={1} color="rgba(255, 255, 255, 0.06)" />
            </ReactFlow>
        </Box>
    );
}

function StepCard({ step, index }: { step: IReasoningStep; index: number }) {
    const meta = PHASE_META[step.phase] ?? { label: step.phase, Icon: Brain, color: '#a0aec0' };
    const Icon = meta.Icon;

    return (
        <Box
            id={`reasoning-step-${stepNodeId(step, index)}`}
            sx={{
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderLeft: `3px solid ${meta.color}`,
                borderRadius: 1.5,
                p: 1.5,
                backgroundColor: 'rgba(255, 255, 255, 0.02)',
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
                <Box sx={{ display: 'inline-flex', color: meta.color }}>
                    <Icon size={14} strokeWidth={2.25} />
                </Box>
                <Typography
                    sx={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: meta.color,
                        letterSpacing: '0.04em',
                        textTransform: 'uppercase',
                    }}
                >
                    {meta.label}
                </Typography>
                <Box sx={{ flex: 1 }} />
                <Chip
                    label={`#${index + 1} · iter ${step.iteration}`}
                    size="small"
                    sx={{
                        height: 18,
                        fontSize: '0.62rem',
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        color: 'text.secondary',
                    }}
                />
                {!!step.elapsed_time && (
                    <Typography sx={{ fontSize: '0.65rem', opacity: 0.55, color: 'text.secondary' }}>
                        {formatElapsed(step.elapsed_time)}
                    </Typography>
                )}
            </Box>

            {step.content && (
                <Typography
                    sx={{
                        fontSize: '0.78rem',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                        color: 'text.primary',
                        lineHeight: 1.5,
                    }}
                >
                    {step.content}
                </Typography>
            )}

            {step.considered_tools && step.considered_tools.length > 0 && (
                <Box sx={{ mt: 1 }}>
                    <Typography
                        sx={{
                            fontSize: '0.66rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.08em',
                            opacity: 0.55,
                            mb: 0.5,
                        }}
                    >
                        Considered tools
                    </Typography>
                    <Box component="ul" sx={{ m: 0, pl: 2 }}>
                        {step.considered_tools.map((t, i) => (
                            <Box component="li" key={i} sx={{ fontSize: '0.72rem', mb: 0.25 }}>
                                <Box component="span" sx={{ color: '#93c5fd', fontFamily: 'monospace' }}>
                                    {t.name}
                                </Box>
                                {t.reason && (
                                    <Box component="span" sx={{ opacity: 0.75 }}>
                                        {' '}
                                        — {t.reason}
                                    </Box>
                                )}
                            </Box>
                        ))}
                    </Box>
                </Box>
            )}

            {step.tool_name && (
                <Box sx={{ mt: 1 }}>
                    <Typography
                        sx={{
                            fontSize: '0.66rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.08em',
                            opacity: 0.55,
                            mb: 0.5,
                        }}
                    >
                        Tool
                    </Typography>
                    <Typography
                        sx={{
                            fontSize: '0.74rem',
                            fontFamily: 'monospace',
                            color: '#93c5fd',
                        }}
                    >
                        {step.tool_name}
                    </Typography>
                </Box>
            )}

            {step.tool_arguments && Object.keys(step.tool_arguments).length > 0 && (
                <Box sx={{ mt: 1 }}>
                    <Typography
                        sx={{
                            fontSize: '0.66rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.08em',
                            opacity: 0.55,
                            mb: 0.5,
                        }}
                    >
                        Arguments
                    </Typography>
                    <Box
                        component="pre"
                        sx={{
                            m: 0,
                            p: 1,
                            borderRadius: 1,
                            backgroundColor: 'rgba(0, 0, 0, 0.3)',
                            fontSize: '0.7rem',
                            lineHeight: 1.45,
                            overflow: 'auto',
                            fontFamily: 'monospace',
                            color: '#e2e8f0',
                        }}
                    >
                        {formatJson(step.tool_arguments)}
                    </Box>
                </Box>
            )}

            {step.tool_result && (
                <Box sx={{ mt: 1 }}>
                    <Typography
                        sx={{
                            fontSize: '0.66rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.08em',
                            opacity: 0.55,
                            mb: 0.5,
                        }}
                    >
                        Result
                    </Typography>
                    <Box
                        component="pre"
                        sx={{
                            m: 0,
                            p: 1,
                            borderRadius: 1,
                            backgroundColor: 'rgba(0, 0, 0, 0.3)',
                            fontSize: '0.7rem',
                            lineHeight: 1.45,
                            overflow: 'auto',
                            maxHeight: 240,
                            fontFamily: 'monospace',
                            color: '#e2e8f0',
                        }}
                    >
                        {formatJson(step.tool_result)}
                    </Box>
                </Box>
            )}
        </Box>
    );
}

function ReasoningPanel({ content }: { content: IReasoningMessageContent }) {
    const { steps, complete } = content;

    return (
        <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Brain size={16} />
                <Typography sx={{ fontSize: '0.85rem', fontWeight: 700 }}>Reasoning trace</Typography>
                <Box sx={{ flex: 1 }} />
                <Chip
                    label={complete ? 'complete' : 'in progress'}
                    size="small"
                    sx={{
                        height: 20,
                        fontSize: '0.66rem',
                        backgroundColor: complete ? 'rgba(134, 239, 172, 0.15)' : 'rgba(147, 197, 253, 0.15)',
                        color: complete ? '#86efac' : '#93c5fd',
                    }}
                />
                <Chip
                    label={`${steps.length} step${steps.length === 1 ? '' : 's'}`}
                    size="small"
                    sx={{
                        height: 20,
                        fontSize: '0.66rem',
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        color: 'text.secondary',
                    }}
                />
            </Box>
            <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.08)' }} />
            <ReasoningGraph steps={steps} complete={complete} />
            {steps.map((step, i) => (
                <StepCard key={step.id ?? i} step={step} index={i} />
            ))}
        </Box>
    );
}

export default ReasoningPanel;
