import ThumbDownOutlinedIcon from '@mui/icons-material/ThumbDownOutlined';
import ThumbUpOutlinedIcon from '@mui/icons-material/ThumbUpOutlined';
import { Box, IconButton } from '@mui/material';
import { IMessage } from '../contexts/AssistantContext.types';
import { useAssistantContext } from '../contexts/AssistantContext';
import useMessageFeedback from '../hooks/useMessageFeedback';

function MessageFeedback({ message }: { message: IMessage }) {
    const { currentSessionId, updateMessage } = useAssistantContext();
    const { mutate } = useMessageFeedback();
    const feedback = message.feedback;

    if (!currentSessionId) return null;

    const send = (value: 'up' | 'down') => {
        updateMessage(message.id, { feedback: value });
        mutate({ sessionId: currentSessionId, messageId: message.id, feedback: value });
    };

    return (
        <Box sx={{ mt: 1 }}>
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
