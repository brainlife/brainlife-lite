import { Box, CircularProgress } from '@mui/material';
import { IMessage } from '../contexts/AssistantContext.types';
import BaseMessage from './BaseMessage';

function ChatContent({ loadingNextMessage, messages }: { loadingNextMessage: boolean; messages: IMessage[] }) {
    return (
        <Box p={4}>
            {messages.map((message) => (
                <BaseMessage key={message.id} message={message} />
            ))}
            {loadingNextMessage && (
                <Box sx={{ display: 'flex', alignItems: 'center', position: 'relative', marginBottom: '20rem' }}>
                    <CircularProgress
                        sx={{
                            position: 'absolute',
                            top: '0px',
                        }}
                        size={20}
                    />
                </Box>
            )}
        </Box>
    );
}

export default ChatContent;
