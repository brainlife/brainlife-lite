import BaseModal from '@/ui/Layout/BaseModal';
import { Box, Button, Chip, Divider, Paper, Stack, Typography } from '@mui/material';
import { ILlmCall } from '@/domains/assistant/Assistant.model';
import CodeBlock from './CodeBlock';
import { formatElapsed, formatJson } from '@/domains/assistant/ReasoningPanel.helpers';
import SectionLabel from './SectionLabel';

const ROLE_COLORS: Record<string, string> = {
    system: 'var(--mui-palette-secondary-main)',
    user: 'var(--mui-palette-info-main)',
    assistant: 'var(--mui-palette-success-main)',
    tool: 'var(--mui-palette-warning-main)',
};

function LlmMessageBlock({ role, content }: { role: string; content: unknown }) {
    const color = ROLE_COLORS[role] ?? 'var(--mui-palette-text-disabled)';
    return (
        <Paper variant="outlined" sx={{ p: 1, borderRadius: 1, borderLeft: `3px solid ${color}` }}>
            <SectionLabel color={color}>{role}</SectionLabel>
            <CodeBlock>{typeof content === 'string' ? content : formatJson(content)}</CodeBlock>
        </Paper>
    );
}

function LlmCallsDialog({ calls, open, onClose }: { calls: ILlmCall[]; open: boolean; onClose: () => void }) {
    return (
        <BaseModal
            open={open}
            onClose={onClose}
            maxWidth="md"
            title={`LLM calls (${calls.length})`}
            actions={<Button onClick={onClose}>Close</Button>}
            body={
                <Stack spacing={2} useFlexGap>
                    {calls.map((call, i) => (
                        <Stack key={i} spacing={1} useFlexGap>
                            <Stack direction="row" spacing={1} useFlexGap alignItems="center">
                                <Typography variant="body2" fontWeight={700} color="text.secondary">
                                    Call #{i + 1}
                                </Typography>
                                {!!call.elapsed_time && (
                                    <Typography variant="caption" color="text.secondary">
                                        {formatElapsed(call.elapsed_time)}
                                    </Typography>
                                )}
                                {call.error && <Chip label="error" size="small" color="error" />}
                            </Stack>
                            {call.messages?.map((message, j) => (
                                <LlmMessageBlock key={j} role={message.role} content={message.content} />
                            ))}
                            {!!call.messages?.length && (call.response != null || !!call.tool_calls?.length) && (
                                <Divider>
                                    <Typography variant="overline" lineHeight="normal" color="text.secondary">
                                        response
                                    </Typography>
                                </Divider>
                            )}
                            {call.response != null && <LlmMessageBlock role="assistant" content={call.response} />}
                            {call.tool_calls && call.tool_calls.length > 0 && (
                                <Box>
                                    <SectionLabel>Tool calls</SectionLabel>
                                    <CodeBlock>{formatJson(call.tool_calls)}</CodeBlock>
                                </Box>
                            )}
                            {call.error && <CodeBlock color="error">{call.error}</CodeBlock>}
                            {i < calls.length - 1 && <Divider />}
                        </Stack>
                    ))}
                </Stack>
            }
        />
    );
}

export default LlmCallsDialog;
