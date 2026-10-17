import AvatarProfileList from '@/components/Avatar/AvatarProfileList';
import UsersSelector from '@/components/selectors/UsersSelector';
import { IBrainlifeLiteProfile } from '@/hooks/userQueries';
import { Box } from '@mui/material';
import { ProjectUserRole } from '../hooks/useProjectEdit';

const emptySelectedUsers: IBrainlifeLiteProfile[] = [];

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
                    <AvatarProfileList
                        userIds={userIds}
                        variant="dense"
                        displayName="default"
                        onDeleteUser={onRemoveUser}
                    />
                </Box>
            )}
            <Box sx={{ width: '100%' }}>
                <UsersSelector
                    size="medium"
                    placeholder={placeholderByRole[role]}
                    selectedUsers={emptySelectedUsers}
                    onSelectedUsersChange={(users) => {
                        const addedUser = users[0];
                        if (addedUser?.sub) onAddUser(addedUser.sub.toString());
                    }}
                />
            </Box>
        </Box>
    );
}

export default ProjectUsersEditor;
