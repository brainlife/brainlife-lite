import { useAuth } from '@/contexts/AuthContext';
import { Typography } from '@mui/material';
import { PropsWithChildren } from 'react';

function AuthRouteGuard({ children }: PropsWithChildren) {
    const { auth } = useAuth();

    if (!auth.jwt) {
        return (
            <Typography color="warning.dark" p={4}>
                You must be logged in to access this page. Please login to continue.
            </Typography>
        );
    }

    return <>{children}</>;
}

export default AuthRouteGuard;
