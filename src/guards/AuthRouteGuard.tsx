import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { PropsWithChildren } from 'react';

function AuthRouteGuard({ children }: PropsWithChildren) {
    const { auth } = useAuth();

    if (!auth.jwt) {
        return <Navigate replace to="/" />;
    }

    return <>{children}</>;
}

export default AuthRouteGuard;
