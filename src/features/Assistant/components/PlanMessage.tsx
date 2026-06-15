import { Box, ButtonBase, CircularProgress, Collapse, Typography } from '@mui/material';
import { Check, ChevronDown, ChevronRight, Circle } from 'lucide-react';
import { useState } from 'react';
import { IMcpCall, IMessage, IPlanMessageContent } from '../contexts/AssistantContext.types';

const summarizeArgs = (args?: Record<string, any>) => {
    if (!args) return '';
    const parts = Object.entries(args).map(([k, v]) => {
        const value = typeof v === 'string' ? `"${v}"` : JSON.stringify(v);
        return `${k}: ${value}`;
    });
    const joined = parts.join(', ');
    return joined.length > 60 ? `${joined.slice(0, 57)}…` : joined;
};

const formatCall = (call: IMcpCall) => `${call.tool}(${summarizeArgs(call.args)})`;

function PlanMessage({ message }: { message: IMessage }) {
    const { steps, doneCount, currentStepCalls, status, complete } = message.content as IPlanMessageContent;
    const [userExpanded, setUserExpanded] = useState<boolean | null>(null);

    const expanded = userExpanded !== null ? userExpanded : !complete;
    const showStatus = !!status && !complete;
    const collapsible = !!complete;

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
                fontSize: '0.78rem',
            }}
        >
            <ButtonBase
                onClick={collapsible ? () => setUserExpanded(!expanded) : undefined}
                disableRipple={!collapsible}
                focusRipple={collapsible}
                sx={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                    py: 0.25,
                    borderRadius: '6px',
                    cursor: collapsible ? 'pointer' : 'default',
                    transition: 'background-color 150ms ease',
                    '&:hover': collapsible ? { backgroundColor: 'rgba(255, 255, 255, 0.04)' } : undefined,
                }}
            >
                <Typography
                    sx={{
                        fontSize: '0.62rem',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.12em',
                        opacity: 0.55,
                    }}
                >
                    {complete ? `Plan · ${steps.length} step${steps.length === 1 ? '' : 's'}` : 'Planning'}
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

            <Collapse in={expanded} timeout={220} unmountOnExit={false}>
                <Box sx={{ mt: 0.75 }}>
                    <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
                        {steps.map((step, i) => {
                            const done = i < doneCount;
                            const inProgress = i === doneCount && !complete;
                            const callsToShow = done
                                ? step.calls.length
                                : inProgress
                                  ? Math.min(currentStepCalls ?? 0, step.calls.length)
                                  : 0;
                            return (
                                <Box component="li" key={i} sx={{ py: 0.4 }}>
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 1,
                                            fontSize: '0.78rem',
                                            opacity: done ? 0.55 : inProgress ? 1 : 0.6,
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                display: 'inline-flex',
                                                width: 14,
                                                height: 14,
                                                flexShrink: 0,
                                                color: done
                                                    ? 'success.light'
                                                    : inProgress
                                                      ? 'primary.light'
                                                      : 'text.disabled',
                                            }}
                                        >
                                            {done ? (
                                                <Check size={14} strokeWidth={2.5} />
                                            ) : inProgress ? (
                                                <CircularProgress
                                                    size={12}
                                                    thickness={5}
                                                    sx={{ color: 'primary.light' }}
                                                />
                                            ) : (
                                                <Circle size={12} strokeWidth={2} />
                                            )}
                                        </Box>
                                        <Typography
                                            sx={{
                                                fontSize: 'inherit',
                                                textDecoration: done ? 'line-through' : 'none',
                                                textDecorationColor: 'rgba(255,255,255,0.3)',
                                            }}
                                        >
                                            {step.label}
                                        </Typography>
                                    </Box>

                                    {callsToShow > 0 && (
                                        <Box sx={{ pl: 3, mt: 0.4 }}>
                                            {step.calls.slice(0, callsToShow).map((call, j) => (
                                                <Box
                                                    key={j}
                                                    sx={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 0.75,
                                                        py: 0.2,
                                                        opacity: done ? 0.5 : 0.85,
                                                    }}
                                                >
                                                    <Box
                                                        sx={{
                                                            display: 'inline-flex',
                                                            color: 'text.disabled',
                                                            flexShrink: 0,
                                                        }}
                                                    >
                                                        <ChevronRight size={11} strokeWidth={2.5} />
                                                    </Box>
                                                    <Typography
                                                        sx={{
                                                            fontFamily:
                                                                'ui-monospace, SFMono-Regular, Menlo, monospace',
                                                            fontSize: '0.68rem',
                                                            lineHeight: 1.4,
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                        }}
                                                    >
                                                        <Box
                                                            component="span"
                                                            sx={{
                                                                opacity: 0.55,
                                                                mr: 0.5,
                                                            }}
                                                        >
                                                            {call.server}
                                                        </Box>
                                                        <Box component="span" sx={{ color: 'primary.light' }}>
                                                            {formatCall(call)}
                                                        </Box>
                                                    </Typography>
                                                </Box>
                                            ))}
                                        </Box>
                                    )}
                                </Box>
                            );
                        })}
                    </Box>

                    {showStatus && (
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
                                    fontSize: '0.72rem',
                                    opacity: 0.75,
                                    fontStyle: 'italic',
                                    letterSpacing: '0.01em',
                                }}
                            >
                                {status}…
                            </Typography>
                        </Box>
                    )}
                </Box>
            </Collapse>
        </Box>
    );
}

export default PlanMessage;
