import AutocompleteSelectUsersFromServer from '@/components/AutocompleteSelectUsersFromServer';
import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import { Box, IconButton, Typography } from '@mui/material';
import { X } from 'lucide-react';
import { ProjectUserRole } from '../hooks/useProjectEdit';

function ProjectUsersEditor({
    role,
    userIds,
    onAddUser,
    onRemoveUser,
}: {
    role: ProjectUserRole;
    userIds: string[];
    onAddUser: (userSub: string) => void;
    onRemoveUser: (userSub: string) => void;
}) {
    const placeholderByRole: Record<ProjectUserRole, string> = {
        admins: 'add admins...',
        members: 'add members...',
        guests: 'add guests...',
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <Typography
                    variant="subtitle2"
                    sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        px: 1,
                        py: 0.35,
                        borderRadius: 999,
                        bgcolor: '#edf4fb',
                        color: '#194d7d',
                        textTransform: 'capitalize',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        lineHeight: 1,
                    }}
                >
                    {role}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.72rem' }}>
                    {userIds.length} selected
                </Typography>
            </Box>
            {userIds.length > 0 && (
                <Box
                    sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 0.75,
                        mb: 1.5,
                        p: 1.25,
                        borderRadius: 1.5,
                        border: '1px solid',
                        borderColor: '#e3e8ef',
                        bgcolor: '#fafbfd',
                    }}
                >
                    {userIds.map((userId) => (
                        <Box
                            key={userId}
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                minWidth: 0,
                                maxWidth: '100%',
                                gap: 0.6,
                                px: 0.9,
                                py: 0.45,
                                borderRadius: 999,
                                bgcolor: 'background.paper',
                                border: '1px solid',
                                borderColor: '#e3e8ef',
                                boxShadow: '0 1px 1px rgba(15, 23, 42, 0.03)',
                                overflow: 'hidden',
                            }}
                        >
                            <Box sx={{ minWidth: 0, maxWidth: '100%' }}>
                                <AvatarProfileProjectUser userId={userId} displayName="default" variant="dense" />
                            </Box>
                            <IconButton
                                size="small"
                                sx={{ color: 'text.secondary', flexShrink: 0 }}
                                onClick={() => onRemoveUser(userId)}
                                aria-label={`remove ${role}`}
                            >
                                <X size={14} />
                            </IconButton>
                        </Box>
                    ))}
                </Box>
            )}
            <Box sx={{ width: '100%' }}>
                <AutocompleteSelectUsersFromServer
                    size="medium"
                    placeholder={placeholderByRole[role]}
                    onSelectUser={(user) => {
                        if (user.sub) onAddUser(user.sub.toString());
                    }}
                />
            </Box>
        </Box>
    );
}

export default ProjectUsersEditor;
