import AppRoutesStyles from '@/AppRoutes.styles';
import { Box, IconButton, TextField, Typography } from '@mui/material';
import { Bot, Send } from 'lucide-react';
import logo from '@/assets/logo.svg';

function Assistant() {
    return (
        <Box
            padding={AppRoutesStyles.margin}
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
                    <Box
                        sx={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            display: 'flex',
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
                </Box>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', px: '2rem' }}>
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
                                    // slee-scrollbar for textfield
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
                                <IconButton>
                                    <Send />
                                </IconButton>
                            ),
                        },
                    }}
                />
            </Box>
        </Box>
    );
}

export default Assistant;
