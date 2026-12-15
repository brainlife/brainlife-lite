import { IProvTaskNode } from '@/domains/dataset/useGetDatasetProvenance';
import { userQueries } from '@/domains/user/userQueries';
import { Box, Skeleton, Typography } from '@mui/material';
import { UserX } from 'lucide-react';
import UserProfile from '@/domains/user/UserProfile';
import { useQuery } from '@tanstack/react-query';
import DatasetProvenanceGraphDetailBoxFrame from './DatasetProvenanceGraphDetailBoxFrame';

function DatasetProvenanceGraphDetailBoxUser({ node }: { node: IProvTaskNode }) {
    const { data: user, isLoading } = useQuery(userQueries.detail(node.userId));

    if (isLoading) {
        return (
            <DatasetProvenanceGraphDetailBoxFrame>
                <Skeleton width="100%" height="100%" sx={{ transform: 'none', transformOrigin: '0 0' }} />
            </DatasetProvenanceGraphDetailBoxFrame>
        );
    }

    if (!user) {
        return (
            <DatasetProvenanceGraphDetailBoxFrame
                sx={{ borderColor: 'error.main', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
            >
                <Typography variant="body2" sx={{ color: 'error.main', display: 'flex', alignItems: 'center' }}>
                    <UserX style={{ marginRight: '8px' }} />
                    Could not find user!
                </Typography>
            </DatasetProvenanceGraphDetailBoxFrame>
        );
    }

    const institution = user.profile?.public?.institution;
    const bio = user.profile?.public?.bio;

    return (
        <DatasetProvenanceGraphDetailBoxFrame>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography
                    variant="body2"
                    sx={{
                        fontSize: '12px',
                        backgroundColor: 'gray',
                        borderRadius: '4px',
                        padding: '0.2rem 0.4rem',
                        color: 'white',
                    }}
                    color="gray"
                >
                    User
                </Typography>
            </Box>
            <Box sx={{ width: '100%', marginTop: '1rem' }}>
                <UserProfile
                    bio={bio}
                    institution={institution}
                    fullname={user.fullname}
                    username={user.username}
                    avatar={user.avatar}
                    email={user.email}
                />
            </Box>
        </DatasetProvenanceGraphDetailBoxFrame>
    );
}

export default DatasetProvenanceGraphDetailBoxUser;
