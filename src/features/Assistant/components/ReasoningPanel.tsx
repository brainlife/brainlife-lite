import { Box, Chip, Divider, Typography } from '@mui/material';
import { Brain, ClipboardList, Eye, Lightbulb, ListChecks, Sparkles, Wrench } from 'lucide-react';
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

function StepCard({ step, index }: { step: IReasoningStep; index: number }) {
    const meta = PHASE_META[step.phase] ?? { label: step.phase, Icon: Brain, color: '#a0aec0' };
    const Icon = meta.Icon;

    return (
        <Box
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
                                <Box component="span" sx={{ color: '#93c5fd', fontFamily: 'ui-monospace, monospace' }}>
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
                            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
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
                            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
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
                            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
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
            {steps.map((step, i) => (
                <StepCard key={step.id ?? i} step={step} index={i} />
            ))}
        </Box>
    );
}

export default ReasoningPanel;
