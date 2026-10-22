import { PropsWithChildren } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { canUseValidationEngine } from '@/features/ValidationEngine/validationEngine';

export default function ValidationEngineRouteGuard({ children }: PropsWithChildren) {
    const { auth } = useAuth();
    return canUseValidationEngine(auth.payload.scopes?.warehouse) ? (
        <>{children}</>
    ) : (
        <Navigate replace to="/notallowed" />
    );
}
