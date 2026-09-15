import AutocompleteSelectUsersFromServer from '@/components/AutocompleteSelectUsersFromServer';
import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import { Box, IconButton } from '@mui/material';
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
            {userIds.length > 0 && (
                <Box
                    sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 0.75,
                        mb: 1.5,
                        p: 1,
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
                                overflow: 'hidden',
                            }}
                        >
                            <AvatarProfileProjectUser userId={userId} displayName="default" variant="dense" />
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
