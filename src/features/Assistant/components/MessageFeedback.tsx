import ThumbDownOutlinedIcon from '@mui/icons-material/ThumbDownOutlined';
import ThumbUpOutlinedIcon from '@mui/icons-material/ThumbUpOutlined';
import { Box, IconButton, Typography } from '@mui/material';
import { IMessage } from '../contexts/AssistantContext.types';
import { useAssistantContext } from '../contexts/AssistantContext';

function MessageFeedback({ message }: { message: IMessage }) {
    const { currentSessionId, sendFeedback } = useAssistantContext();
    const feedback = message.feedback;

    if (!currentSessionId) return null;

    const send = (value: 'up' | 'down') => sendFeedback(message.id, value);

    return (
        <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="textSecondary" sx={{ marginRight: 1 }}>
                How did <em>skai</em> do?
            </Typography>
            <IconButton
                size="small"
                aria-label="Good response"
                sx={{ color: 'inherit', opacity: feedback === 'up' ? 1 : 0.4, '&:hover': { opacity: 1 } }}
                onClick={() => send('up')}
            >
                <ThumbUpOutlinedIcon fontSize="inherit" />
            </IconButton>
            <IconButton
                size="small"
                aria-label="Bad response"
                sx={{ color: 'inherit', opacity: feedback === 'down' ? 1 : 0.4, '&:hover': { opacity: 1 } }}
                onClick={() => send('down')}
            >
                <ThumbDownOutlinedIcon fontSize="inherit" />
            </IconButton>
        </Box>
    );
}

export default MessageFeedback;
