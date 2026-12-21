import { Box, Button, Chip, Divider, Icon, Paper, Typography } from '@mui/material';
import { Plus, UsersIcon } from 'lucide-react';

const users = [
    { name: 'Taylor Grafft', role: 'Owner' },
    { name: 'Anibal Solon Heinsfeld', role: 'Admin' },
    { name: 'Blaire Porter', role: 'Member' },
    { name: 'Filima Patrick Leo', role: 'Member' },
    { name: 'Franco Pestilli', role: 'Member' },
];

const ROLE_COLORS: Record<string, 'primary' | 'info'> = { Owner: 'primary', Admin: 'info' };

function CardUsers() {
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
                    <UsersIcon size={20} />
                </Icon>
                <Typography variant="h6">Users</Typography>
                <Button sx={{ marginLeft: 'auto' }} size="small">
                    <Plus size={16} />
                    Add user
                </Button>
            </Box>
            <Divider />
            <Box sx={{ my: 2, overflowY: 'auto', maxHeight: 'calc(100% - 64px)', scrollbarColor: 'lightgray white' }}>
                {users.length == 0 && (
                    <Typography variant="body2" color="warning.dark" sx={{ padding: '1rem 0' }}>
                        No users
                    </Typography>
                )}

                {users.map((user) => (
                    <Box key={user.name} sx={{ display: 'flex', p: 0.5, justifyContent: 'space-between' }}>
                        <Typography variant="body2">{user.name}</Typography>
                        <Chip size="small" color={ROLE_COLORS[user.role] ?? 'secondary'} label={user.role} />
                    </Box>
                ))}
            </Box>
        </Paper>
    );
}

export default CardUsers;
