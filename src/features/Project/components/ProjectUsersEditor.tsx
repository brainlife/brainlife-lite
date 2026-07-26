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
    return (
        <Box>
            <Typography variant="subtitle2" fontWeight="bold" sx={{ textTransform: 'capitalize', mb: 1 }}>
                {role}
            </Typography>
            {userIds.length > 0 && (
                <Box
                    sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 1,
                        mb: 2,
                        p: 1.5,
                        borderRadius: 1,
                        border: '1px solid',
                        borderColor: 'divider',
                        bgcolor: 'grey.50',
                    }}
                >
                    {userIds.map((userId) => (
                        <Box
                            key={userId}
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 0.5,
                                px: 1,
                                py: 0.5,
                                borderRadius: 1,
                                bgcolor: 'background.paper',
                                border: '1px solid',
                                borderColor: 'divider',
                            }}
                        >
                            <AvatarProfileProjectUser userId={userId} displayName="default" />
                            <IconButton
                                size="small"
                                onClick={() => onRemoveUser(userId)}
                                aria-label={`remove ${role}`}
                            >
                                <X size={14} />
                            </IconButton>
                        </Box>
                    ))}
                </Box>
            )}
            <AutocompleteSelectUsersFromServer
                size="medium"
                onSelectUser={(user) => {
                    if (user.sub) onAddUser(user.sub.toString());
                }}
            />
        </Box>
    );
}

export default ProjectUsersEditor;
