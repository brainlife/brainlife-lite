import {
    Box,
    ButtonBase,
    CircularProgress,
    Collapse,
    Divider,
    List,
    ListItem,
    Paper,
    Stack,
    Typography,
} from '@mui/material';
import { Check, ChevronRight, Circle } from 'lucide-react';
import { useState } from 'react';
import { IMcpCall, IMessage, IPlanMessageContent } from '@/domains/assistant/Assistant.model';
import ExpandChevron from './ExpandChevron';

const summarizeArgs = (args?: Record<string, unknown>) => {
    if (!args) return '';
    const parts = Object.entries(args).map(([k, v]) => {
        const value = typeof v === 'string' ? `"${v}"` : JSON.stringify(v);
        return `${k}: ${value}`;
    });
    const joined = parts.join(', ');
    return joined.length > 60 ? `${joined.slice(0, 57)}…` : joined;
};

const formatCall = (call: IMcpCall) => `${call.tool}(${summarizeArgs(call.args)})`;

function PlanStepIcon({ done, inProgress }: { done: boolean; inProgress: boolean }) {
    if (done) return <Check size={14} strokeWidth={2.5} color="var(--mui-palette-success-main)" />;
    if (inProgress) return <CircularProgress size={14} thickness={5} />;
    return <Circle size={14} strokeWidth={2} color="var(--mui-palette-text-disabled)" />;
}

function PlanMessage({ message }: { message: IMessage }) {
    const { steps, doneCount, currentStepCalls, status, complete } = message.content as IPlanMessageContent;
    const [userExpanded, setUserExpanded] = useState<boolean | null>(null);

    const expanded = userExpanded !== null ? userExpanded : !complete;
    const showStatus = !!status && !complete;
    const collapsible = !!complete;

    return (
        <Paper variant="outlined" sx={{ maxWidth: '85%', px: 2, py: 1.25 }}>
            <ButtonBase
                disabled={!collapsible}
                onClick={() => setUserExpanded(!expanded)}
                sx={{
                    width: '100%',
                    justifyContent: 'space-between',
                    py: 0.25,
                    borderRadius: 1,
                    '&:hover': { bgcolor: 'surfaceMuted' },
                }}
            >
                <Typography variant="overline" lineHeight="normal" color="text.secondary">
                    {complete ? `Plan · ${steps.length} step${steps.length === 1 ? '' : 's'}` : 'Planning'}
                </Typography>
                {collapsible && <ExpandChevron expanded={expanded} />}
            </ButtonBase>

            <Collapse in={expanded} timeout={220} unmountOnExit={false}>
                <List dense disablePadding sx={{ mt: 0.75 }}>
                    {steps.map((step, i) => {
                        const done = i < doneCount;
                        const inProgress = i === doneCount && !complete;
                        let callsToShow = 0;
                        let labelColor = 'text.disabled';
                        if (done) {
                            callsToShow = step.calls.length;
                            labelColor = 'text.secondary';
                        } else if (inProgress) {
                            callsToShow = Math.min(currentStepCalls ?? 0, step.calls.length);
                            labelColor = 'text.primary';
                        }
                        return (
                            <ListItem key={i} disablePadding sx={{ display: 'block', py: 0.4 }}>
                                <Stack direction="row" spacing={1} useFlexGap alignItems="center">
                                    <PlanStepIcon done={done} inProgress={inProgress} />
                                    <Typography
                                        variant="body2"
                                        color={labelColor}
                                        sx={{ textDecoration: done ? 'line-through' : 'none' }}
                                    >
                                        {step.label}
                                    </Typography>
                                </Stack>

                                {callsToShow > 0 && (
                                    <Box sx={{ pl: 3, mt: 0.4 }}>
                                        {step.calls.slice(0, callsToShow).map((call, j) => (
                                            <Stack
                                                key={j}
                                                direction="row"
                                                spacing={0.75}
                                                useFlexGap
                                                alignItems="center"
                                            >
                                                <ChevronRight
                                                    size={11}
                                                    strokeWidth={2.5}
                                                    color="var(--mui-palette-text-disabled)"
                                                />
                                                <Typography variant="caption" fontFamily="monospace" noWrap>
                                                    <Typography
                                                        component="span"
                                                        variant="inherit"
                                                        color="text.secondary"
                                                        sx={{ mr: 0.5 }}
                                                    >
                                                        {call.server}
                                                    </Typography>
                                                    <Typography component="span" variant="inherit" color="primary">
                                                        {formatCall(call)}
                                                    </Typography>
                                                </Typography>
                                            </Stack>
                                        ))}
                                    </Box>
                                )}
                            </ListItem>
                        );
                    })}
                </List>

                {showStatus && (
                    <>
                        <Divider sx={{ my: 1.25 }} />
                        <Stack direction="row" spacing={1} useFlexGap alignItems="center">
                            <CircularProgress size={11} thickness={5} />
                            <Typography variant="caption" color="text.secondary" fontStyle="italic">
                                {status}…
                            </Typography>
                        </Stack>
                    </>
                )}
            </Collapse>
        </Paper>
    );
}

export default PlanMessage;
