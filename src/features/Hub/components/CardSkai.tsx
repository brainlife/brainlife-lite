import { SkaiLocationState } from '@/features/Assistant/contexts/AssistantContext.types';
import { Box, Button, IconButton, TextField } from '@mui/material';
import { Send } from 'lucide-react';
import { KeyboardEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';

const prompts = [
    'Summarize recent activity',
    'Find public t1 weighted datasets',
    'Suggest a processing pipeline for data',
];

function CardSkai() {
    const navigate = useNavigate();
    const [message, setMessage] = useState('');

    const openAgent = (prompt: string) => {
        const trimmed = prompt.trim();
        if (!trimmed) return;
        navigate('/skai', { state: { id: uuidv4(), prompt: trimmed } satisfies SkaiLocationState });
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            openAgent(message);
        }
    };

    return (
        <TextField
            fullWidth
            multiline
            placeholder="Ask SKAI..."
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={handleKeyDown}
            sx={{
                height: '100%',
                minHeight: 0,
                borderRadius: 3,
                display: 'flex',
                bgcolor: 'background.paper',
                flexDirection: 'column',
                '& .MuiInputBase-root': {
                    flex: 1,
                    flexDirection: 'column',
                    alignItems: 'stretch',
                    height: '100%',
                    borderRadius: 3,
                    p: 2,
                    gap: 1,
                },
                '& .MuiInputBase-input': {
                    flex: 1,
                    height: '100% !important',
                    overflow: 'auto !important',
                    boxSizing: 'border-box',
                    alignSelf: 'stretch',
                    p: 0,
                },
                '& .MuiOutlinedInput-notchedOutline': {
                    border: 'none',
                },
                '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': {
                    border: 'none',
                },
                '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    border: '1px solid',
                    borderColor: 'primary.main',
                },
            }}
            slotProps={{
                input: {
                    endAdornment: (
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'flex-end',
                                gap: 1,
                                width: '100%',
                                flexShrink: 0,
                            }}
                        >
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, flex: 1, minWidth: 0 }}>
                                {prompts.map((prompt) => (
                                    <Button
                                        key={prompt}
                                        size="small"
                                        variant="outlined"
                                        onClick={() => openAgent(prompt)}
                                        sx={{ textTransform: 'none' }}
                                    >
                                        {prompt}
                                    </Button>
                                ))}
                            </Box>
                            <IconButton
                                aria-label="Send to SKAI"
                                color="primary"
                                disabled={!message.trim()}
                                onClick={() => openAgent(message)}
                                sx={{ flexShrink: 0 }}
                            >
                                <Send size={18} />
                            </IconButton>
                        </Box>
                    ),
                },
            }}
        />
    );
}

export default CardSkai;
