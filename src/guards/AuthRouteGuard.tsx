import { useAuth } from '@/contexts/AuthContext';
import { Typography } from '@mui/material';
import { PropsWithChildren } from 'react';

function AuthRouteGuard({ children }: PropsWithChildren) {
    const { auth } = useAuth();

    if (!auth.jwt) {
        <Typography color="warning.dark" sx={{ margin: '1rem' }}>
            You are not logged in. Please login to continue.
        </Typography>;
    }

    return <>{children}</>;
}

export default AuthRouteGuard;
