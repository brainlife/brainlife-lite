import { Box, IconButton, TextField, Tooltip, Typography } from '@mui/material';
import { Bot, CirclePlus, Send } from 'lucide-react';
import logo from '@/assets/logo.svg';
import ChatContent from './components/ChatContent';
import { useAssistant } from './contexts/AssistantContext';
import { EMessageType, IMessage } from './contexts/AssistantContext.types';
import { v4 as uuidv4 } from 'uuid';

const messages: IMessage[] = [
    {
        type: EMessageType.TEXT,
        content: 'Hello, Id like you to tell me more about the CMC dataset in brainlife',
        id: uuidv4(),
        author: '2579',
        sentAt: new Date(),
    },
    {
        type: EMessageType.TEXT,
        content:
            'The CMC project has a total dataset size of 5TB, which includes various data types such as imaging data, genomic data, and clinical records.',
        id: uuidv4(),
        author: 'assistant',
        sentAt: new Date(),
    },
    {
        type: EMessageType.PLOT,
        content: {
            type: 'LINE',
            data: [
                { x: 'A', y: 30 },
                { x: 'B', y: 45 },
                { x: 'C', y: 28 },
                { x: 'D', y: 80 },
                { x: 'E', y: 55 },
            ],
        },
        id: uuidv4(),
        author: 'assistant',
        sentAt: new Date(),
    },
    {
        type: EMessageType.PLOT,
        content: {
            type: 'BAR',
            data: [
                { x: 'A', y: 30 },
                { x: 'B', y: 45 },
                { x: 'C', y: 28 },
                { x: 'D', y: 80 },
                { x: 'E', y: 55 },
            ],
        },
        id: uuidv4(),
        author: 'assistant',
        sentAt: new Date(),
    },
    {
        type: EMessageType.TEXT,
        content: 'Can you show me a visualization example of the CMC dataset?',
        id: uuidv4(),
        author: '2579',
        sentAt: new Date(),
    },
    {
        type: EMessageType.TEXT,
        content: 'Sure, here is a visualization example of the CMC dataset',
        id: uuidv4(),
        author: 'assistant',
        sentAt: new Date(),
    },
    {
        type: EMessageType.VISUALIZATION,
        content: {
            url: 'https://neuroglancer.bossdb.io/#!%7B%22dimensions%22:%7B%22x%22:%5B8e-9%2C%22m%22%5D%2C%22y%22:%5B8e-9%2C%22m%22%5D%2C%22z%22:%5B4e-8%2C%22m%22%5D%7D%2C%22position%22:%5B120172.5625%2C103932.2578125%2C21365.646484375%5D%2C%22crossSectionScale%22:1%2C%22crossSectionDepth%22:-7.67205949975856%2C%22projectionScale%22:262144%2C%22layers%22:%5B%7B%22type%22:%22image%22%2C%22source%22:%22precomputed://s3://bossdb-open-data/iarpa_microns/minnie/minnie65/em%22%2C%22tab%22:%22source%22%2C%22name%22:%22em%22%7D%2C%7B%22type%22:%22segmentation%22%2C%22source%22:%22precomputed://s3://bossdb-open-data/iarpa_microns/minnie/minnie65/seg%22%2C%22tab%22:%22source%22%2C%22segments%22:%5B%5D%2C%22name%22:%22seg%22%7D%2C%7B%22type%22:%22segmentation%22%2C%22source%22:%22precomputed://s3://bossdb-open-data/iarpa_microns/minnie/minnie65/clefts%22%2C%22tab%22:%22source%22%2C%22segments%22:%5B%5D%2C%22name%22:%22clefts%22%2C%22visible%22:false%7D%2C%7B%22type%22:%22segmentation%22%2C%22source%22:%22precomputed://s3://bossdb-open-data/iarpa_microns/minnie/minnie65/nuclei%22%2C%22tab%22:%22source%22%2C%22segments%22:%5B%5D%2C%22name%22:%22nuclei%22%2C%22visible%22:false%7D%5D%2C%22selectedLayer%22:%7B%22visible%22:true%2C%22layer%22:%22nuclei%22%7D%2C%22layout%22:%224panel%22%7D',
        },
        id: uuidv4(),
        author: 'assistant',
        sentAt: new Date(),
    },
];

function Assistant() {
    const { sendMessage, startNewChat } = useAssistant();

    return (
        <Box
            padding={{
                xs: '0 2rem',
                md: '0 9rem',
                lg: '0 12rem',
                xl: '0 15rem',
            }}
            sx={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: 'grey.200' }}
        >
            <Box
                sx={{
                    flexGrow: 1,
                    overflow: 'hidden',
                    padding: '2rem',
                    boxSizing: 'border-box',
                    width: '100%',
                }}
            >
                <Box sx={{ overflow: 'auto', height: '100%', width: '100%' }} className="sleek-scrollbar">
                    {messages.length === 0 && (
                        <Box
                            sx={{
                                display: 'flex',
                                width: '100%',
                                height: '100%',
                                justifyContent: 'center',
                                textAlign: 'center',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: 2,
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <img src={logo} alt="Brainlife Logo" style={{ width: '50px', height: '50px' }} />
                                <Bot size={60} />
                            </Box>
                            <Typography variant="h5" gutterBottom>
                                Get started with Brainlife Assistant
                            </Typography>
                        </Box>
                    )}
                    {messages.length > 0 && <ChatContent messages={messages} />}
                </Box>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', px: '2rem', mb: 4 }}>
                <TextField
                    fullWidth
                    color="secondary"
                    sx={{
                        backgroundColor: 'grey.50',
                        borderRadius: '24px',
                        '& .MuiOutlinedInput-root fieldset': {
                            border: 'none', // prevent border of textfield from appearing on click
                        },
                        mb: '2rem',
                    }}
                    size="medium"
                    placeholder="Type your message here..."
                    className="sleek-scrollbar"
                    multiline
                    maxRows={4}
                    slotProps={{
                        input: {
                            sx: {
                                borderRadius: '24px',
                                padding: '8px 2rem',
                                textarea: {
                                    // sleek-scrollbar for textfield
                                    '&::-webkit-scrollbar': {
                                        width: '6px',
                                        backgroundColor: 'transparent',
                                    },
                                    '&::-webkit-scrollbar-thumb': {
                                        backgroundColor: '#d1d5db',
                                        borderRadius: '3px',
                                    },
                                    '&::-webkit-scrollbar-thumb:hover': {
                                        backgroundColor: '#9ca3af',
                                        cursor: 'pointer',
                                    },
                                    '&::-webkit-scrollbar-thumb:active': {
                                        backgroundColor: '#7f8590',
                                        cursor: 'pointer',
                                    },
                                },
                            },
                            endAdornment: (
                                <>
                                    <Tooltip title="Send message" placement="top">
                                        <IconButton>
                                            <Send />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title="New chat" placement="top">
                                        <IconButton>
                                            <CirclePlus />
                                        </IconButton>
                                    </Tooltip>
                                </>
                            ),
                        },
                    }}
                />
            </Box>
        </Box>
    );
}

export default Assistant;
