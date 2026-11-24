import { Box, Button, ButtonBase, CircularProgress, Collapse, Typography } from '@mui/material';
import { Brain, Check, ChevronDown, ClipboardList, Eye, Lightbulb, ListChecks, Sparkles, Wrench } from 'lucide-react';
import { ReactNode, useEffect, useMemo, useState } from 'react';
import { useAssistantContext } from '../contexts/AssistantContext';
import { EReactPhase, IMessage, IReasoningMessageContent, IReasoningStep } from '../contexts/AssistantContext.types';

const PHASE_META: Record<EReactPhase, { label: string; Icon: typeof Brain; color: string }> = {
    [EReactPhase.PLANNING]: { label: 'Planning', Icon: ClipboardList, color: 'info.light' },
    [EReactPhase.THOUGHT]: { label: 'Thought', Icon: Lightbulb, color: 'warning.light' },
    [EReactPhase.TOOL_CONSIDERATION]: { label: 'Tool consideration', Icon: ListChecks, color: 'info.light' },
    [EReactPhase.ACTION]: { label: 'Action', Icon: Wrench, color: 'primary.light' },
    [EReactPhase.OBSERVATION]: { label: 'Observation', Icon: Eye, color: 'success.light' },
    [EReactPhase.FINAL_ANSWER]: { label: 'Final answer', Icon: Sparkles, color: 'success.light' },
};

const truncate = (s: string, max = 120) => {
    if (!s) return '';
    return s.length > max ? `${s.slice(0, max - 1)}…` : s;
};

function ReasoningMessage({ message }: { message: IMessage }) {
    const { steps, complete } = message.content as IReasoningMessageContent;
    const { addPanel, focusPanel, panels } = useAssistantContext();

    const [userExpanded, setUserExpanded] = useState<boolean | null>(null);
    const expanded = userExpanded !== null ? userExpanded : !complete;
    const collapsible = complete;

    const panelId = `reasoning-${message.id}`;
    const panelOpen = useMemo(() => panels.some((p) => p.id === panelId), [panels, panelId]);

    useEffect(() => {
        if (!panelOpen) return;
        addPanel({
            id: panelId,
            type: 'REASONING',
            title: 'Reasoning details',
            content: { steps, complete },
        });
    }, [panelOpen, panelId, steps, complete, addPanel]);

    const openPanel = () => {
        addPanel({
            id: panelId,
            type: 'REASONING',
            title: 'Reasoning details',
            content: { steps, complete },
        });
        focusPanel(panelId);
    };

    const currentStep: IReasoningStep | undefined = !complete ? steps[steps.length - 1] : undefined;
    const headerLabel = complete ? `Reasoning · ${steps.length} step${steps.length === 1 ? '' : 's'}` : 'Thinking';

    return (
        <Box
            sx={{
                maxWidth: '85%',
                border: '1px solid',
                borderColor: 'rgba(255, 255, 255, 0.12)',
                borderRadius: '12px',
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                backdropFilter: 'blur(4px)',
                px: 2,
                py: 1.25,
                fontSize: 'data.fontSize',
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <ButtonBase
                    onClick={collapsible ? () => setUserExpanded(!expanded) : undefined}
                    disableRipple={!collapsible}
                    focusRipple={collapsible}
                    sx={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-start',
                        gap: 0.75,
                        py: 0.25,
                        borderRadius: '6px',
                        cursor: collapsible ? 'pointer' : 'default',
                        transition: 'background-color 150ms ease',
                        '&:hover': collapsible ? { backgroundColor: 'rgba(255, 255, 255, 0.04)' } : undefined,
                    }}
                >
                    <Box sx={{ display: 'inline-flex', color: 'primary.light', opacity: 0.85 }}>
                        <Brain size={13} strokeWidth={2.25} />
                    </Box>
                    <Typography
                        sx={{
                            fontSize: 'caption.fontSize',
                            fontWeight: 600,
                            textTransform: 'uppercase',
                            letterSpacing: '0.12em',
                            opacity: 0.55,
                        }}
                    >
                        {headerLabel}
                    </Typography>
                    {collapsible && (
                        <Box
                            sx={{
                                display: 'inline-flex',
                                color: 'inherit',
                                opacity: 0.55,
                                transition: 'transform 200ms ease',
                                transform: expanded ? 'rotate(0deg)' : 'rotate(-90deg)',
                            }}
                        >
                            <ChevronDown size={14} strokeWidth={2} />
                        </Box>
                    )}
                </ButtonBase>
                <Button
                    size="small"
                    onClick={openPanel}
                    variant="text"
                    sx={{
                        textTransform: 'none',
                        fontSize: 'caption.fontSize',
                        color: 'primary.light',
                        minWidth: 0,
                        px: 0.75,
                        py: 0.25,
                        '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.06)' },
                    }}
                >
                    {panelOpen ? 'View details' : 'Open details'}
                </Button>
            </Box>

            <Collapse in={expanded} timeout={220} unmountOnExit={false}>
                <Box sx={{ mt: 0.75 }}>
                    <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
                        {steps.map((step, i) => {
                            const isLast = i === steps.length - 1;
                            const inProgress = !complete && isLast;
                            const meta = PHASE_META[step.phase] ?? {
                                label: step.phase,
                                Icon: Brain,
                                color: 'text.disabled',
                            };
                            const Icon = meta.Icon;
                            const subline =
                                step.phase === EReactPhase.ACTION && step.tool_name
                                    ? step.tool_name
                                    : truncate(step.content || '');

                            let StatusIcon: ReactNode;
                            if (inProgress) {
                                StatusIcon = (
                                    <CircularProgress size={12} thickness={5} sx={{ color: 'primary.light' }} />
                                );
                            } else {
                                StatusIcon = <Check size={14} strokeWidth={2.5} />;
                            }

                            return (
                                <Box component="li" key={step.id ?? i} sx={{ py: 0.4 }}>
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            gap: 1,
                                            fontSize: 'data.fontSize',
                                            opacity: inProgress ? 1 : 0.7,
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                display: 'inline-flex',
                                                width: 14,
                                                height: 14,
                                                mt: '2px',
                                                flexShrink: 0,
                                                color: inProgress ? 'primary.light' : 'success.light',
                                            }}
                                        >
                                            {StatusIcon}
                                        </Box>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                                                <Box sx={{ display: 'inline-flex', color: meta.color }}>
                                                    <Icon size={11} strokeWidth={2.25} />
                                                </Box>
                                                <Typography
                                                    sx={{
                                                        fontSize: 'caption.fontSize',
                                                        fontWeight: 600,
                                                        color: meta.color,
                                                    }}
                                                >
                                                    {meta.label}
                                                </Typography>
                                                <Typography
                                                    sx={{
                                                        fontSize: 'caption.fontSize',
                                                        opacity: 0.5,
                                                        letterSpacing: '0.04em',
                                                    }}
                                                >
                                                    · #{step.iteration}
                                                </Typography>
                                            </Box>
                                            {subline && (
                                                <Typography
                                                    sx={{
                                                        fontSize: 'data.fontSize',
                                                        lineHeight: 1.35,
                                                        opacity: 0.85,
                                                        wordBreak: 'break-word',
                                                    }}
                                                >
                                                    {subline}
                                                </Typography>
                                            )}
                                        </Box>
                                    </Box>
                                </Box>
                            );
                        })}
                    </Box>

                    {currentStep && (
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1,
                                mt: 1.25,
                                pt: 1.25,
                                borderTop: '1px solid',
                                borderColor: 'rgba(255, 255, 255, 0.08)',
                            }}
                        >
                            <CircularProgress size={11} thickness={5} sx={{ color: 'primary.light' }} />
                            <Typography
                                sx={{
                                    fontSize: 'caption.fontSize',
                                    opacity: 0.75,
                                    fontStyle: 'italic',
                                    letterSpacing: '0.01em',
                                }}
                            >
                                {PHASE_META[currentStep.phase]?.label ?? currentStep.phase}…
                            </Typography>
                        </Box>
                    )}
                </Box>
            </Collapse>
        </Box>
    );
}

export default ReasoningMessage;
