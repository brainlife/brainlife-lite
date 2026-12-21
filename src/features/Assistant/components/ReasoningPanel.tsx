import { Box, Chip, Divider, Paper, Stack, Typography } from '@mui/material';
import { Bot, Brain } from 'lucide-react';
import { ReactNode, useState } from 'react';
import { IReasoningMessageContent, IReasoningStep } from '@/domains/assistant/Assistant.model';
import CodeBlock from './CodeBlock';
import LlmCallsDialog from './LlmCallsDialog';
import ReasoningGraph from './ReasoningGraph';
import PhaseIcon from '@/domains/assistantChat/PhaseIcon';
import { formatElapsed, formatJson, phaseMeta, stepNodeId } from '@/domains/assistant/ReasoningPanel.helpers';
import SectionLabel from './SectionLabel';

const scrollToStep = (nodeId: string) =>
    document.getElementById(`reasoning-step-${nodeId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });

function StepSection({ label, children }: { label: string; children: ReactNode }) {
    return (
        <Box sx={{ mt: 1 }}>
            <SectionLabel>{label}</SectionLabel>
            {children}
        </Box>
    );
}

function StepCard({ step, index }: { step: IReasoningStep; index: number }) {
    const meta = phaseMeta(step);
    const [callsOpen, setCallsOpen] = useState(false);

    return (
        <Paper
            id={`reasoning-step-${stepNodeId(step, index)}`}
            variant="outlined"
            sx={{ p: 1.5, borderRadius: 1.5, borderLeft: `3px solid ${meta.color}` }}
        >
            <Stack direction="row" spacing={1} useFlexGap alignItems="center" sx={{ mb: 0.75 }}>
                <PhaseIcon phase={step.phase} size={14} color={meta.color} />
                <Typography variant="overline" lineHeight="normal" fontWeight={700} color={meta.color} sx={{ flex: 1 }}>
                    {meta.label}
                </Typography>
                <Chip label={`#${index + 1} · iter ${step.iteration}`} size="small" />
                {!!step.llm_calls?.length && (
                    <Chip
                        icon={<Bot size={11} />}
                        label={`${step.llm_calls.length} LLM call${step.llm_calls.length === 1 ? '' : 's'}`}
                        size="small"
                        color="secondary"
                        onClick={() => setCallsOpen(true)}
                    />
                )}
                {!!step.elapsed_time && (
                    <Typography variant="caption" color="text.secondary">
                        {formatElapsed(step.elapsed_time)}
                    </Typography>
                )}
            </Stack>
            {!!step.llm_calls?.length && (
                <LlmCallsDialog calls={step.llm_calls} open={callsOpen} onClose={() => setCallsOpen(false)} />
            )}

            {step.content && (
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                    {step.content}
                </Typography>
            )}

            {step.considered_tools && step.considered_tools.length > 0 && (
                <StepSection label="Considered tools">
                    <Box component="ul" sx={{ m: 0, pl: 2 }}>
                        {step.considered_tools.map((t, i) => (
                            <Typography key={i} component="li" variant="caption">
                                <Typography component="span" variant="inherit" fontFamily="monospace" color="info.main">
                                    {t.name}
                                </Typography>
                                {t.reason && (
                                    <Typography component="span" variant="inherit" color="text.secondary">
                                        {' '}
                                        — {t.reason}
                                    </Typography>
                                )}
                            </Typography>
                        ))}
                    </Box>
                </StepSection>
            )}

            {step.tool_name && (
                <StepSection label="Tool">
                    <Typography variant="body2" fontFamily="monospace" color="info.main">
                        {step.tool_name}
                    </Typography>
                </StepSection>
            )}

            {step.tool_arguments && Object.keys(step.tool_arguments).length > 0 && (
                <StepSection label="Arguments">
                    <CodeBlock>{formatJson(step.tool_arguments)}</CodeBlock>
                </StepSection>
            )}

            {step.tool_result && (
                <StepSection label="Result">
                    <CodeBlock>{formatJson(step.tool_result)}</CodeBlock>
                </StepSection>
            )}
        </Paper>
    );
}

function ReasoningPanel({ content }: { content: IReasoningMessageContent }) {
    const { steps, complete } = content;

    return (
        <Stack spacing={1.5} useFlexGap sx={{ p: 2 }}>
            <Stack direction="row" spacing={1} useFlexGap alignItems="center">
                <Brain size={16} />
                <Typography variant="body1" fontWeight={700} sx={{ flex: 1 }}>
                    Reasoning trace
                </Typography>
                <Chip
                    label={complete ? 'complete' : 'in progress'}
                    size="small"
                    color={complete ? 'success' : 'info'}
                />
                <Chip label={`${steps.length} step${steps.length === 1 ? '' : 's'}`} size="small" />
            </Stack>
            <Divider />
            <ReasoningGraph steps={steps} complete={complete} onStepClick={scrollToStep} />
            {steps.map((step, i) => (
                <StepCard key={step.id ?? i} step={step} index={i} />
            ))}
        </Stack>
    );
}

export default ReasoningPanel;
