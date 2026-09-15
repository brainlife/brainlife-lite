import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { matchPath, useLocation } from 'react-router-dom';
import {
    IAuth,
    initialAuth,
    performJwtRefresh,
    redirectToBrainlifeLogin,
    resolveInitialAuth,
    tryParseJWT,
} from './AuthContext.helpers';
import { clearSwitchUserJwt } from '@/features/Admin/switchUser.helpers';

interface IAuthContext {
    auth: IAuth;
    validateAndSetJWT: (jwt: string, doExpirationCheck: boolean) => void;
    clearAuth: () => void;
    refreshJwt: () => Promise<void>;
}

const AuthContext = createContext<IAuthContext | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [auth, setAuth] = useState<IAuth>(resolveInitialAuth);

    const clearAuth = useCallback(() => {
        localStorage.removeItem('jwt');
        clearSwitchUserJwt();
        setAuth(initialAuth);
    }, []);

    const validateAndSetJWT = useCallback((jwt: string, doExpirationCheck: boolean) => {
        const parsedAuth = tryParseJWT(jwt, doExpirationCheck);
        if (parsedAuth) {
            setAuth(parsedAuth);
            return;
        }
        redirectToBrainlifeLogin();
    }, []);

    const refreshJwt = useCallback(async () => {
        await performJwtRefresh((jwt) => validateAndSetJWT(jwt, true));
    }, [validateAndSetJWT]);

    const { pathname } = useLocation();
    const projectId = matchPath({ path: '/projects/:projectId', end: false }, pathname)?.params.projectId;

    useEffect(() => {
        if (!projectId) return;
        void refreshJwt();
    }, [projectId, refreshJwt]);

    // Handle storage event to sync auth state across tabs/DevTools
    useEffect(() => {
        const handleStorage = (event: StorageEvent) => {
            if (event.key === 'jwt' && !event.newValue) {
                clearAuth();
            }
        };
        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, [clearAuth]);

    const value: IAuthContext = {
        auth,
        validateAndSetJWT,
        clearAuth,
        refreshJwt,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): IAuthContext {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
