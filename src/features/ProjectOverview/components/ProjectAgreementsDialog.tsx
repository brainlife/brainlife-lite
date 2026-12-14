import ProjectAgreements from '@/domains/project/ProjectAgreements';
import { useAuth } from '@/app/AuthContext';
import { userQueries } from '@/domains/user/userQueries';
import { IProject } from '@/domains/project/Project.model';
import { Box, CircularProgress, Dialog, DialogContent, DialogTitle, IconButton } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { XIcon } from 'lucide-react';

function ProjectAgreementsDialog({
    isOpen,
    onClose,
    agreements = [],
}: {
    isOpen: boolean;
    onClose: () => void;
    agreements: IProject['agreements'];
}) {
    const { auth } = useAuth();
    const userId = auth.payload.sub?.toString() ?? '';
    const { data: user, isLoading: userIsLoading } = useQuery(userQueries.detail(userId));
    const userAgreements = user?.profile?.private?.agreements ?? {};

    if (userIsLoading) {
        return (
            <Dialog open={isOpen} onClose={onClose}>
                <CircularProgress sx={{ padding: '1rem' }} />
            </Dialog>
        );
    }

    return (
        <Dialog open={isOpen} onClose={onClose} maxWidth="md" fullWidth>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <DialogTitle>Project Data Use Agreements</DialogTitle>
                <IconButton onClick={onClose} sx={{ marginRight: '24px' }}>
                    <XIcon size={20} color="red" />
                </IconButton>
            </Box>
            <DialogContent>
                <ProjectAgreements
                    onCancel={onClose}
                    agreements={agreements}
                    userAgreements={userAgreements}
                    userId={userId}
                />
            </DialogContent>
        </Dialog>
    );
}

export default ProjectAgreementsDialog;
