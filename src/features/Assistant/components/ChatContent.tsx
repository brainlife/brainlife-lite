import { Box } from '@mui/material';
import { IMessage } from '../contexts/AssistantContext.types';
import BaseMessage from './BaseMessage';

function ChatContent({ messages }: { messages: IMessage[] }) {
    return (
        <Box p={4}>
            {messages.map((message) => (
                <BaseMessage key={message.id} message={message} />
            ))}
        </Box>
    );
}

export default ChatContent;
