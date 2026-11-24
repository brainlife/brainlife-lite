import { Box, Chip, Dialog, Divider, IconButton, Typography } from '@mui/material';
import { Bot, Brain, ClipboardList, Eye, Lightbulb, ListChecks, Maximize2, Sparkles, Wrench, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import ReactFlow, { Background, Edge, MarkerType, Node, Position } from 'reactflow';
import 'reactflow/dist/style.css';
import { EReactPhase, ILlmCall, IReasoningMessageContent, IReasoningStep } from '../contexts/AssistantContext.types';

const PHASE_META: Record<EReactPhase, { label: string; Icon: typeof Brain; color: string; description: string }> = {
    [EReactPhase.PLANNING]: {
        label: 'Planning',
        Icon: ClipboardList,
        color: '#7dd3fc',
        description: 'Outlines the overall approach before starting to reason',
    },
    [EReactPhase.THOUGHT]: {
        label: 'Thought',
        Icon: Lightbulb,
        color: '#fcd34d',
        description: 'Reasons about the current state and what to do next',
    },
    [EReactPhase.TOOL_CONSIDERATION]: {
        label: 'Tool consideration',
        Icon: ListChecks,
        color: '#a5b4fc',
        description: 'Weighs which tools could help with the next step',
    },
    [EReactPhase.ACTION]: {
        label: 'Action',
        Icon: Wrench,
        color: '#93c5fd',
        description: 'Executes a tool call with chosen arguments',
    },
    [EReactPhase.OBSERVATION]: {
        label: 'Observation',
        Icon: Eye,
        color: '#86efac',
        description: 'Interprets the result returned by the tool',
    },
    [EReactPhase.FINAL_ANSWER]: {
        label: 'Final answer',
        Icon: Sparkles,
        color: '#86efac',
        description: 'The conclusion delivered back to the user',
    },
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
const BAND_PAD = 12;

function IterationBand({ data }: { data: { iteration: number; width: number; height: number; odd: boolean } }) {
    return (
        <Box
            sx={{
                width: data.width,
                height: data.height,
                borderRadius: 1,
                backgroundColor: data.odd ? 'rgba(255, 255, 255, 0.045)' : 'rgba(255, 255, 255, 0.015)',
                border: '1px solid rgba(255, 255, 255, 0.05)',
            }}
        >
            <Typography
                sx={{
                    fontSize: 'caption.fontSize',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: 'rgba(255, 255, 255, 0.4)',
                    p: 0.5,
                    pl: 0.75,
                }}
            >
                iter {data.iteration}
            </Typography>
        </Box>
    );
}

const NODE_TYPES = { iterationBand: IterationBand };

const stepNodeId = (step: IReasoningStep, index: number) => String(step.id ?? `step-${index}`);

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

function buildGraph(steps: IReasoningStep[], complete: boolean) {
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
        const meta = PHASE_META[step.phase] ?? { label: step.phase, Icon: Brain, color: '#a0aec0' };
        const id = stepNodeId(step, i);
        const { col, row } = grid[i];
        const firstInColumn = row === 0;
        const lastInColumn = row === columns[col].length - 1;
        return {
            id,
            position: {
                x: col * (NODE_W + COL_GAP),
                y: BAND_HEADER + row * (NODE_H + ROW_GAP),
            },
            targetPosition: firstInColumn && col > 0 ? Position.Left : Position.Top,
            sourcePosition: lastInColumn && col < columns.length - 1 ? Position.Right : Position.Bottom,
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
                                fontSize: 'caption.fontSize',
                                fontWeight: 700,
                                color: meta.color,
                                letterSpacing: '0.04em',
                                textTransform: 'uppercase',
                            }}
                        >
                            {meta.label}
                        </Typography>
                        <Typography
                            sx={{
                                fontSize: 'caption.fontSize',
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

const scrollToStep = (nodeId: string) =>
    document.getElementById(`reasoning-step-${nodeId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });

function Flow({ nodes, edges, onStepClick }: { nodes: Node[]; edges: Edge[]; onStepClick: (nodeId: string) => void }) {
    return (
        <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={NODE_TYPES}
            fitView
            minZoom={0.2}
            maxZoom={2}
            nodesConnectable={false}
            onNodeClick={(_, node) => onStepClick(node.id)}
        >
            <Background gap={16} size={1} color="rgba(255, 255, 255, 0.06)" />
        </ReactFlow>
    );
}

function GraphLegend() {
    return (
        <Box
            sx={{
                position: 'absolute',
                bottom: 16,
                right: 16,
                zIndex: 5,
                p: 1.25,
                borderRadius: 1,
                backgroundColor: 'rgba(20, 22, 28, 0.9)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                maxWidth: 280,
            }}
        >
            <Typography
                sx={{
                    fontSize: 'caption.fontSize',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: 'rgba(255, 255, 255, 0.4)',
                    mb: 0.5,
                }}
            >
                Legend
            </Typography>
            {Object.values(PHASE_META).map(({ label, description, color, Icon }) => (
                <Box key={label} sx={{ mb: 0.75, '&:last-child': { mb: 0 } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Box sx={{ display: 'inline-flex', color }}>
                            <Icon size={10} strokeWidth={2.25} />
                        </Box>
                        <Typography sx={{ fontSize: 'caption.fontSize', fontWeight: 700, color }}>{label}</Typography>
                    </Box>
                    <Typography
                        sx={{
                            fontSize: 'caption.fontSize',
                            color: 'rgba(255, 255, 255, 0.6)',
                            lineHeight: 1.35,
                            pl: 1.75,
                        }}
                    >
                        {description}
                    </Typography>
                </Box>
            ))}
        </Box>
    );
}

function ReasoningGraph({ steps, complete }: { steps: IReasoningStep[]; complete: boolean }) {
    const { nodes, edges } = useMemo(() => buildGraph(steps, complete), [steps, complete]);
    const [fullscreen, setFullscreen] = useState(false);

    if (steps.length < 2) return null;

    return (
        <Box
            sx={{
                position: 'relative',
                height: 280,
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: 1.5,
                backgroundColor: 'rgba(255, 255, 255, 0.02)',
            }}
        >
            <Flow nodes={nodes} edges={edges} onStepClick={scrollToStep} />
            <IconButton
                size="small"
                aria-label="Open graph full screen"
                onClick={() => setFullscreen(true)}
                sx={{ position: 'absolute', top: 4, right: 4, zIndex: 5, color: 'text.secondary' }}
            >
                <Maximize2 size={14} />
            </IconButton>
            <Dialog
                fullScreen
                open={fullscreen}
                onClose={() => setFullscreen(false)}
                PaperProps={{ sx: { backgroundColor: '#14161c', backgroundImage: 'none' } }}
            >
                <Box sx={{ position: 'relative', height: '100%' }}>
                    <Flow
                        nodes={nodes}
                        edges={edges}
                        onStepClick={(nodeId) => {
                            setFullscreen(false);
                            scrollToStep(nodeId);
                        }}
                    />
                    <GraphLegend />
                    <IconButton
                        aria-label="Close full screen graph"
                        onClick={() => setFullscreen(false)}
                        sx={{ position: 'absolute', top: 8, right: 8, zIndex: 5, color: 'text.secondary' }}
                    >
                        <X size={18} />
                    </IconButton>
                </Box>
            </Dialog>
        </Box>
    );
}

const ROLE_COLORS: Record<string, string> = {
    system: '#c4b5fd',
    user: '#93c5fd',
    assistant: '#86efac',
    tool: '#fcd34d',
};

const sectionLabelSx = {
    fontSize: 'caption.fontSize',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    opacity: 0.55,
    mb: 0.5,
};

const preSx = {
    m: 0,
    p: 1,
    borderRadius: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    fontSize: 'caption.fontSize',
    lineHeight: 1.45,
    overflow: 'auto',
    maxHeight: 320,
    fontFamily: 'monospace',
    color: '#e2e8f0',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
};

function LlmMessageBlock({ role, content }: { role: string; content: unknown }) {
    const color = ROLE_COLORS[role] ?? '#a0aec0';
    return (
        <Box
            sx={{
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderLeft: `3px solid ${color}`,
                borderRadius: 1,
                p: 1,
                backgroundColor: 'rgba(255, 255, 255, 0.02)',
            }}
        >
            <Typography sx={{ ...sectionLabelSx, color, opacity: 1, mb: 0.5 }}>{role}</Typography>
            <Box component="pre" sx={preSx}>
                {typeof content === 'string' ? content : formatJson(content)}
            </Box>
        </Box>
    );
}

function LlmCallsDialog({ calls, open, onClose }: { calls: ILlmCall[]; open: boolean; onClose: () => void }) {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            PaperProps={{ sx: { backgroundColor: '#14161c', backgroundImage: 'none' } }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 2, pb: 1 }}>
                <Bot size={16} />
                <Typography sx={{ fontSize: 'body2.fontSize', fontWeight: 700 }}>LLM calls ({calls.length})</Typography>
                <Box sx={{ flex: 1 }} />
                <IconButton
                    size="small"
                    aria-label="Close LLM calls"
                    onClick={onClose}
                    sx={{ color: 'text.secondary' }}
                >
                    <X size={16} />
                </IconButton>
            </Box>
            <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.08)' }} />
            <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2, overflow: 'auto' }}>
                {calls.map((call, i) => (
                    <Box key={i} sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography sx={{ fontSize: 'caption.fontSize', fontWeight: 700, color: 'text.secondary' }}>
                                Call #{i + 1}
                            </Typography>
                            {!!call.elapsed_time && (
                                <Typography
                                    sx={{ fontSize: 'caption.fontSize', opacity: 0.55, color: 'text.secondary' }}
                                >
                                    {formatElapsed(call.elapsed_time)}
                                </Typography>
                            )}
                            {call.error && (
                                <Chip
                                    label="error"
                                    size="small"
                                    sx={{
                                        height: 18,
                                        fontSize: 'caption.fontSize',
                                        backgroundColor: 'rgba(252, 165, 165, 0.15)',
                                        color: '#fca5a5',
                                    }}
                                />
                            )}
                        </Box>
                        {call.messages?.map((m, j) => <LlmMessageBlock key={j} role={m.role} content={m.content} />)}
                        {!!call.messages?.length && (call.response != null || !!call.tool_calls?.length) && (
                            <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.08)' }}>
                                <Typography sx={{ ...sectionLabelSx, mb: 0 }}>response</Typography>
                            </Divider>
                        )}
                        {call.response != null && <LlmMessageBlock role="assistant" content={call.response} />}
                        {call.tool_calls && call.tool_calls.length > 0 && (
                            <Box>
                                <Typography sx={sectionLabelSx}>Tool calls</Typography>
                                <Box component="pre" sx={preSx}>
                                    {formatJson(call.tool_calls)}
                                </Box>
                            </Box>
                        )}
                        {call.error && (
                            <Box component="pre" sx={{ ...preSx, color: '#fca5a5' }}>
                                {call.error}
                            </Box>
                        )}
                        {i < calls.length - 1 && <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.08)' }} />}
                    </Box>
                ))}
            </Box>
        </Dialog>
    );
}

function StepCard({ step, index }: { step: IReasoningStep; index: number }) {
    const meta = PHASE_META[step.phase] ?? { label: step.phase, Icon: Brain, color: '#a0aec0' };
    const Icon = meta.Icon;
    const [callsOpen, setCallsOpen] = useState(false);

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
                        fontSize: 'data.fontSize',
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
                        fontSize: 'caption.fontSize',
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        color: 'text.secondary',
                    }}
                />
                {!!step.llm_calls?.length && (
                    <Chip
                        icon={<Bot size={11} />}
                        label={`${step.llm_calls.length} LLM call${step.llm_calls.length === 1 ? '' : 's'}`}
                        size="small"
                        onClick={() => setCallsOpen(true)}
                        sx={{
                            height: 18,
                            fontSize: 'caption.fontSize',
                            backgroundColor: 'rgba(196, 181, 253, 0.12)',
                            color: '#c4b5fd',
                            '& .MuiChip-icon': { color: '#c4b5fd', ml: 0.5 },
                        }}
                    />
                )}
                {!!step.elapsed_time && (
                    <Typography sx={{ fontSize: 'caption.fontSize', opacity: 0.55, color: 'text.secondary' }}>
                        {formatElapsed(step.elapsed_time)}
                    </Typography>
                )}
            </Box>
            {!!step.llm_calls?.length && (
                <LlmCallsDialog calls={step.llm_calls} open={callsOpen} onClose={() => setCallsOpen(false)} />
            )}

            {step.content && (
                <Typography
                    sx={{
                        fontSize: 'data.fontSize',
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
                            fontSize: 'caption.fontSize',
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
                            <Box component="li" key={i} sx={{ fontSize: 'caption.fontSize', mb: 0.25 }}>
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
                            fontSize: 'caption.fontSize',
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
                            fontSize: 'data.fontSize',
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
                            fontSize: 'caption.fontSize',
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
                            fontSize: 'caption.fontSize',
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
                            fontSize: 'caption.fontSize',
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
                            fontSize: 'caption.fontSize',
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
                <Typography sx={{ fontSize: 'body2.fontSize', fontWeight: 700 }}>Reasoning trace</Typography>
                <Box sx={{ flex: 1 }} />
                <Chip
                    label={complete ? 'complete' : 'in progress'}
                    size="small"
                    sx={{
                        height: 20,
                        fontSize: 'caption.fontSize',
                        backgroundColor: complete ? 'rgba(134, 239, 172, 0.15)' : 'rgba(147, 197, 253, 0.15)',
                        color: complete ? '#86efac' : '#93c5fd',
                    }}
                />
                <Chip
                    label={`${steps.length} step${steps.length === 1 ? '' : 's'}`}
                    size="small"
                    sx={{
                        height: 20,
                        fontSize: 'caption.fontSize',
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
