import { Box, Typography } from '@mui/material';
import { IMessage } from '../contexts/AssistantContext.types';

function TextMessage({ message }: { message: IMessage }) {
    if (message.author === 'assistant') {
        return (
            <Box>
                <Typography sx={{ padding: '10px 0px', borderRadius: '20px' }} variant="body1">
                    {message.content}
                </Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Typography
                sx={{
                    backgroundColor: 'primary.main',
                    color: 'white',
                    padding: '10px 18px',
                    borderRadius: '20px',
                    maxWidth: '60%',
                }}
                variant="body1"
            >
                {message.content}
            </Typography>
        </Box>
    );
}

export default TextMessage;
