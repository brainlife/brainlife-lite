import { Box, Divider, Icon, Paper, Typography } from '@mui/material';
import { ShieldCheckIcon } from 'lucide-react';

function CardDataGovernance() {
    return (
        <Paper
            sx={{
                padding: '1rem',
                boxSizing: 'border-box',
                width: '100%',
                height: '100%',
                borderTop: '4px solid',
                borderTopColor: 'primary.main',
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center' }} mb={2}>
                <Icon
                    sx={[
                        {
                            marginRight: '8px',
                            bgcolor: 'secondary.light',
                            padding: '4px',
                            borderRadius: '4px',
                        },
                        (theme) => theme.applyStyles('dark', { color: 'secondary.contrastText' }),
                    ]}
                >
                    <ShieldCheckIcon size={20} />
                </Icon>
                <Typography variant="h6">Data Governance</Typography>
            </Box>
            <Divider />
            <Box>
                <Typography variant="body2" color="warning.dark" sx={{ padding: '1rem 0' }}>
                    No agreements
                </Typography>
            </Box>
        </Paper>
    );
}

export default CardDataGovernance;
