import { PropsWithChildren } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { canUseValidationEngine } from '@/domains/validation/validationEngine';

export default function ValidationEngineRouteGuard({ children }: PropsWithChildren) {
    const { auth } = useAuth();
    return canUseValidationEngine(auth.payload.scopes?.warehouse) ? (
        <>{children}</>
    ) : (
        <Navigate replace to="/notallowed" />
    );
}
