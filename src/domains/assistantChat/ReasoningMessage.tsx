import {
    Button,
    ButtonBase,
    CircularProgress,
    Collapse,
    Divider,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Paper,
    Stack,
    Typography,
} from '@mui/material';
import { Brain, Check } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useAssistantContext } from './AssistantContext';
import { EReactPhase, IMessage, IReasoningMessageContent, IReasoningStep } from '@/domains/assistant/Assistant.model';
import ExpandChevron from './ExpandChevron';
import PhaseIcon from './PhaseIcon';
import { phaseMeta } from '@/domains/assistant/ReasoningPanel.helpers';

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
        <Paper variant="outlined" sx={{ maxWidth: '85%', px: 2, py: 1.25 }}>
            <Stack direction="row" spacing={1} useFlexGap alignItems="center">
                <ButtonBase
                    disabled={!collapsible}
                    onClick={() => setUserExpanded(!expanded)}
                    sx={{
                        flex: 1,
                        justifyContent: 'flex-start',
                        gap: 0.75,
                        py: 0.25,
                        borderRadius: 1,
                        '&:hover': { bgcolor: 'surfaceMuted' },
                    }}
                >
                    <Brain size={13} strokeWidth={2.25} color="var(--mui-palette-primary-main)" />
                    <Typography variant="overline" lineHeight="normal" color="text.secondary">
                        {headerLabel}
                    </Typography>
                    {collapsible && <ExpandChevron expanded={expanded} />}
                </ButtonBase>
                <Button size="small" onClick={openPanel} sx={{ textTransform: 'none' }}>
                    {panelOpen ? 'View details' : 'Open details'}
                </Button>
            </Stack>

            <Collapse in={expanded} timeout={220} unmountOnExit={false}>
                <List dense disablePadding sx={{ mt: 0.75 }}>
                    {steps.map((step, i) => {
                        const inProgress = !complete && i === steps.length - 1;
                        const meta = phaseMeta(step);
                        const subline =
                            step.phase === EReactPhase.ACTION && step.tool_name
                                ? step.tool_name
                                : truncate(step.content || '');

                        return (
                            <ListItem key={step.id ?? i} disablePadding alignItems="flex-start" sx={{ py: 0.4 }}>
                                <ListItemIcon sx={{ minWidth: 22, mt: 0.25 }}>
                                    {inProgress ? (
                                        <CircularProgress size={14} thickness={5} />
                                    ) : (
                                        <Check size={14} strokeWidth={2.5} color="var(--mui-palette-success-main)" />
                                    )}
                                </ListItemIcon>
                                <ListItemText
                                    sx={{ my: 0 }}
                                    slotProps={{ secondary: { sx: { wordBreak: 'break-word' } } }}
                                    primary={
                                        <Stack direction="row" spacing={0.75} useFlexGap alignItems="center">
                                            <PhaseIcon phase={step.phase} size={11} color={meta.color} />
                                            <Typography variant="caption" fontWeight={600} color={meta.color}>
                                                {meta.label}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                · #{step.iteration}
                                            </Typography>
                                        </Stack>
                                    }
                                    secondary={subline}
                                />
                            </ListItem>
                        );
                    })}
                </List>

                {currentStep && (
                    <>
                        <Divider sx={{ my: 1.25 }} />
                        <Stack direction="row" spacing={1} useFlexGap alignItems="center">
                            <CircularProgress size={11} thickness={5} />
                            <Typography variant="caption" color="text.secondary" fontStyle="italic">
                                {phaseMeta(currentStep).label}…
                            </Typography>
                        </Stack>
                    </>
                )}
            </Collapse>
        </Paper>
    );
}

export default ReasoningMessage;
