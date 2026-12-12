import EngineSubjectMapping from './EngineSubjectMapping';
import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Alert, Box, Button, Divider, Stack, Typography } from '@mui/material';
import api from '@/app/axios.config';
import { IBrainlifeLiteProfile } from '@/domains/user/userQueries';
import { UserSearchField } from './UserSearchField';
import { engineApi, engineError } from '@/features/ValidationEngine/validationEngine';

export default function EngineTeams() {
    const requests = useQuery({
        queryKey: ['engine-team-requests'],
        queryFn: engineApi.teamRequests,
        refetchInterval: 10000,
    });
    const review = useMutation({
        mutationFn: ({ id, status }: { id: string; status: 'approved' | 'rejected' }) =>
            engineApi.reviewTeamRequest(id, status),
        onSuccess: () => {
            void requests.refetch();
        },
    });
    const [user, setUser] = useState<IBrainlifeLiteProfile | null>(null);
    const endpoint = `${import.meta.env.VITE_AUTH_API_URL}engine-teams/${user?.sub}`;
    const role = useQuery({
        queryKey: ['engine-team-role', user?.sub],
        queryFn: async () => (await api.get<{ enabled: boolean }>(endpoint)).data,
        enabled: !!user?.sub,
    });
    const change = useMutation({
        mutationFn: async (enabled: boolean) => api.put(endpoint, { enabled }),
        onSuccess: () => {
            void role.refetch();
        },
    });
    return (
        <Stack spacing={2}>
            <EngineSubjectMapping />
            <Divider />
            <Typography variant="h6">Team membership requests</Typography>
            <Typography color="text.secondary">
                Approve membership only after confirming that the user belongs to the team. Approved users can submit
                evaluations for that team and become administrators of its private team project.
            </Typography>
            {(requests.error || review.error) && (
                <Alert severity="error">{engineError(requests.error || review.error)}</Alert>
            )}
            {!requests.isLoading && !requests.data?.length && !requests.error && (
                <Typography>No pending requests.</Typography>
            )}
            {(requests.data || []).map((request) => (
                <Box key={request.id} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                    <Typography fontWeight={600}>{request.team}</Typography>
                    <Typography>
                        User ID: {request.requester} · Requested {new Date(request.createdAt).toLocaleDateString()}
                    </Typography>
                    <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                        <Button
                            disabled={review.isPending}
                            variant="contained"
                            onClick={() => review.mutate({ id: request.id, status: 'approved' })}
                        >
                            Approve
                        </Button>
                        <Button
                            disabled={review.isPending}
                            color="error"
                            onClick={() => review.mutate({ id: request.id, status: 'rejected' })}
                        >
                            Reject
                        </Button>
                    </Stack>
                </Box>
            ))}
            <Divider />
            <Typography variant="h6">Page access</Typography>
            <Typography color="text.secondary">
                The engine-teams role grants access to CONNECTS Validation Engine and its leaderboard.
            </Typography>
            <UserSearchField
                label="Engine team member"
                value={user}
                disabled={change.isPending}
                onChange={(value) => {
                    setUser(value);
                    change.reset();
                }}
            />
            {(role.error || change.error) && <Alert severity="error">{engineError(role.error || change.error)}</Alert>}
            {role.data && (
                <Button
                    variant="contained"
                    color={role.data.enabled ? 'warning' : 'primary'}
                    disabled={change.isPending || role.isFetching}
                    onClick={() => change.mutate(!role.data.enabled)}
                >
                    {role.data.enabled ? 'Remove engine-teams role' : 'Grant engine-teams role'}
                </Button>
            )}
            {change.isSuccess && (
                <Alert severity="success">
                    Role updated. The user must refresh their token or sign in again for the change to appear.
                </Alert>
            )}
        </Stack>
    );
}
