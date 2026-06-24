import AutocompleteSelectUsersFromServer from '@/components/AutocompleteSelectUsersFromServer';
import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import { Box, IconButton } from '@mui/material';
import { X } from 'lucide-react';

function AppMaintainersEditor({
    adminIds,
    onAddMaintainer,
    onRemoveMaintainer,
}: {
    adminIds: string[];
    onAddMaintainer: (userSub: string) => void;
    onRemoveMaintainer: (userSub: string) => void;
}) {
    return (
        <Box sx={{ maxWidth: 560 }}>
            {adminIds.length > 0 && (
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
                    {adminIds.map((userId) => (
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
                            <AvatarProfileProjectUser userId={userId} showUsername />
                            <IconButton
                                size="small"
                                onClick={() => onRemoveMaintainer(userId)}
                                aria-label="remove maintainer"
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
                    if (user.sub) onAddMaintainer(user.sub.toString());
                }}
            />
        </Box>
    );
}

export default AppMaintainersEditor;
