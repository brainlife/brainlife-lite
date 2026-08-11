import { useAuth } from '@/contexts/AuthContext';
import { PropsWithChildren } from 'react';
import { Navigate } from 'react-router-dom';

function AdminRouteGuard({ children }: PropsWithChildren) {
    const { auth } = useAuth();
    const isBrainlifeAdmin = auth.payload.scopes?.warehouse?.includes('admin') ?? false;

    if (!isBrainlifeAdmin) {
        return <Navigate replace to="/notallowed" />;
    }

    return <>{children}</>;
}

export default AdminRouteGuard;
