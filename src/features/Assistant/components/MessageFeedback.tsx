import ThumbDownOutlinedIcon from '@mui/icons-material/ThumbDownOutlined';
import ThumbUpOutlinedIcon from '@mui/icons-material/ThumbUpOutlined';
import { IconButton, Stack, Typography } from '@mui/material';
import { IMessage } from '../contexts/AssistantContext.types';
import { useAssistantContext } from '../contexts/useAssistantContext';

function MessageFeedback({ message }: { message: IMessage }) {
    const { currentSessionId, sendFeedback } = useAssistantContext();
    const feedback = message.feedback;

    if (!currentSessionId) return null;

    const send = (value: 'up' | 'down') => sendFeedback(message.id, value);

    return (
        <Stack direction="row" spacing={0.5} useFlexGap alignItems="center" sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
                How did <em>skai</em> do?
            </Typography>
            <IconButton
                size="small"
                aria-label="Good response"
                color={feedback === 'up' ? 'primary' : 'default'}
                onClick={() => send('up')}
            >
                <ThumbUpOutlinedIcon fontSize="inherit" />
            </IconButton>
            <IconButton
                size="small"
                aria-label="Bad response"
                color={feedback === 'down' ? 'primary' : 'default'}
                onClick={() => send('down')}
            >
                <ThumbDownOutlinedIcon fontSize="inherit" />
            </IconButton>
        </Stack>
    );
}

export default MessageFeedback;
