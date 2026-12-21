import { Box, Dialog, IconButton, Paper, Stack, Typography } from '@mui/material';
import { Maximize2, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import ReactFlow, { Background, Edge, Handle, Node, NodeProps, Position } from 'reactflow';
// eslint-disable-next-line no-restricted-imports -- React Flow's required base stylesheet
import 'reactflow/dist/style.css';
import { EReactPhase, IReasoningStep } from '@/domains/assistant/Assistant.model';
import PhaseIcon from '@/domains/assistantChat/PhaseIcon';
import { PHASE_META } from '@/domains/assistant/ReasoningPanel.consts';
import { phaseMeta } from '@/domains/assistant/ReasoningPanel.helpers';
import { buildGraph, NODE_W } from './ReasoningGraph.helpers';
import SectionLabel from './SectionLabel';

function IterationBand({ data }: { data: { iteration: number; width: number; height: number; odd: boolean } }) {
    return (
        <Paper
            variant="outlined"
            sx={{
                width: data.width,
                height: data.height,
                p: 0.5,
                borderRadius: 1,
                bgcolor: data.odd ? 'surfaceMuted' : 'background.default',
            }}
        >
            <SectionLabel color="text.disabled">iter {data.iteration}</SectionLabel>
        </Paper>
    );
}

const HANDLE_STYLE = {
    background: 'var(--mui-palette-text-disabled)',
    borderColor: 'var(--mui-palette-background-paper)',
};

function StepNode({ data, targetPosition, sourcePosition }: NodeProps<{ step: IReasoningStep }>) {
    const meta = phaseMeta(data.step);
    return (
        <Paper
            variant="outlined"
            sx={{ width: NODE_W, p: 1, borderRadius: 1.5, borderLeft: `3px solid ${meta.color}`, cursor: 'pointer' }}
        >
            <Handle
                type="target"
                position={targetPosition ?? Position.Top}
                isConnectable={false}
                style={HANDLE_STYLE}
            />
            <Typography component="div" variant="overline" lineHeight="normal" fontWeight={700} color={meta.color}>
                {meta.label}
            </Typography>
            <Typography
                component="div"
                variant="caption"
                lineHeight={1.3}
                sx={{ overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}
            >
                {data.step.tool_name ?? data.step.content}
            </Typography>
            <Handle
                type="source"
                position={sourcePosition ?? Position.Bottom}
                isConnectable={false}
                style={HANDLE_STYLE}
            />
        </Paper>
    );
}

const NODE_TYPES = { iterationBand: IterationBand, stepNode: StepNode };

function Flow({ nodes, edges, onStepClick }: { nodes: Node[]; edges: Edge[]; onStepClick: (nodeId: string) => void }) {
    return (
        <Box sx={{ height: '100%' }}>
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
                <Background gap={16} size={1} color="var(--mui-palette-divider)" />
            </ReactFlow>
        </Box>
    );
}

function GraphLegend() {
    return (
        <Paper
            variant="outlined"
            sx={{ position: 'absolute', bottom: 16, right: 16, zIndex: 5, p: 1.25, borderRadius: 1, maxWidth: 360 }}
        >
            <SectionLabel color="text.disabled">Legend</SectionLabel>
            <Stack spacing={0.75} useFlexGap>
                {Object.values(EReactPhase).map((phase) => (
                    <Box key={phase}>
                        <Stack direction="row" spacing={0.5} useFlexGap alignItems="center">
                            <PhaseIcon phase={phase} size={10} color={PHASE_META[phase].color} />
                            <Typography variant="caption" fontWeight={700} color={PHASE_META[phase].color}>
                                {PHASE_META[phase].label}
                            </Typography>
                        </Stack>
                        <Typography component="div" variant="caption" color="text.secondary" sx={{ pl: 1.75 }}>
                            {PHASE_META[phase].description}
                        </Typography>
                    </Box>
                ))}
            </Stack>
        </Paper>
    );
}

interface ReasoningGraphProps {
    steps: IReasoningStep[];
    complete: boolean;
    onStepClick: (nodeId: string) => void;
}

function ReasoningGraph({ steps, complete, onStepClick }: ReasoningGraphProps) {
    const { nodes, edges } = useMemo(() => buildGraph(steps, complete), [steps, complete]);
    const [fullscreen, setFullscreen] = useState(false);
    const stepClickedInDialog = useRef<string>();

    if (steps.length < 2) return null;

    return (
        <Paper
            variant="outlined"
            sx={{
                position: 'relative',
                height: 280,
                borderRadius: 1.5,
                overflow: 'hidden',
                bgcolor: 'background.default',
            }}
        >
            <Flow nodes={nodes} edges={edges} onStepClick={onStepClick} />
            <IconButton
                size="small"
                aria-label="Open graph full screen"
                onClick={() => setFullscreen(true)}
                sx={{ position: 'absolute', top: 4, right: 4, zIndex: 5 }}
            >
                <Maximize2 size={14} />
            </IconButton>
            <Dialog
                fullScreen
                open={fullscreen}
                onClose={() => setFullscreen(false)}
                slotProps={{
                    paper: { elevation: 0 },
                    transition: {
                        // Closing returns focus to the open button, which interrupts a scroll started any earlier
                        onExited: () => {
                            if (stepClickedInDialog.current) onStepClick(stepClickedInDialog.current);
                            stepClickedInDialog.current = undefined;
                        },
                    },
                }}
            >
                <Box sx={{ position: 'relative', height: '100%' }}>
                    <Flow
                        nodes={nodes}
                        edges={edges}
                        onStepClick={(nodeId) => {
                            stepClickedInDialog.current = nodeId;
                            setFullscreen(false);
                        }}
                    />
                    <GraphLegend />
                    <IconButton
                        aria-label="Close full screen graph"
                        onClick={() => setFullscreen(false)}
                        sx={{ position: 'absolute', top: 8, right: 8, zIndex: 5 }}
                    >
                        <X size={18} />
                    </IconButton>
                </Box>
            </Dialog>
        </Paper>
    );
}

export default ReasoningGraph;
