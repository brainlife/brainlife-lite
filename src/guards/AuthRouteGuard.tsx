import { useAuth } from '@/contexts/AuthContext';
import { Alert, AlertTitle } from '@mui/material';
import { PropsWithChildren } from 'react';

function AuthRouteGuard({ children }: PropsWithChildren) {
    const { auth } = useAuth();

    if (!auth.jwt) {
        return (
            <Alert severity="warning">
                <AlertTitle>You must be logged in to access this page. Please login to continue.</AlertTitle>
            </Alert>
        );
    }

    return <>{children}</>;
}

export default AuthRouteGuard;
