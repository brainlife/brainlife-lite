import { IProfile } from '@/hooks/userQueries';
import { jwtDecode } from 'jwt-decode';
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';

export interface IAuth {
    jwt: string | undefined;
    payload: {
        exp: number | undefined;
        gids: number[] | undefined;
        iat: number | undefined;
        id: string | undefined;
        iss: string | undefined;
        profile: IProfile['profile'] | undefined;
        scopes:
            | {
                  brainlife?: string[];
                  amaretti?: string[];
                  auth?: string[];
                  warehouse?: string[];
              }
            | undefined;
        sub: number | undefined;
    };
}

interface IAuthContext {
    auth: IAuth;
    validateAndSetJWT: (jwt: string, doExpirationCheck: boolean) => void;
    clearAuth: () => void;
}

const AuthContext = createContext<IAuthContext | undefined>(undefined);

const initialAuth: IAuth = {
    jwt: undefined,
    payload: {
        exp: undefined,
        gids: undefined,
        iat: undefined,
        iss: undefined,
        id: undefined,
        profile: undefined,
        scopes: undefined,
        sub: undefined,
    },
};

export const redirectToBrainlifeLogin = () => {
    const redirectURL = encodeURIComponent(window.location.pathname);
    if (window.location.host === 'localhost:3000') {
        // hub is currently whitelisted for development in nginx as an app
        window.location.href = `https://brainlife.io/auth/#!/signin?app=hub&callback=${encodeURIComponent(redirectURL)}`;
    } else {
        window.location.href = `https://brainlife.io/auth/#!/signin?app=lite&callback=${encodeURIComponent(redirectURL)}`;
    }
};

const jwtIsExpired = (jwtPayload: IAuth['payload']) => {
    if (!jwtPayload.exp) return true;
    return Date.now() >= jwtPayload.exp * 1000;
};

export function AuthProvider({ children }: { children: ReactNode }) {
    const [auth, setAuth] = useState<IAuth>(initialAuth);

    const clearAuth = useCallback(() => {
        localStorage.removeItem('jwt');
        setAuth(initialAuth);
    }, []);

    const validateAndSetJWT = useCallback((jwt: string, doExpirationCheck: boolean) => {
        try {
            const decoded: IAuth['payload'] = jwtDecode(jwt);
            if (doExpirationCheck && jwtIsExpired(decoded)) {
                redirectToBrainlifeLogin();
                return;
            }
            localStorage.setItem('jwt', jwt);
            setAuth({
                jwt: jwt,
                payload: decoded,
            });
        } catch (e) {
            console.error(`Could not parse JWT`, e);
            redirectToBrainlifeLogin();
        }
    }, []);

    // handle login redirect from brainlife.io auth
    const handleLoginRedirect = useCallback(() => {
        const doExpirationCheck = import.meta.env.MODE === 'production';

        const url = new URL(window.location.href);
        const jwtFromLocalStorage = localStorage.getItem('jwt');
        localStorage.removeItem('jwt');
        const newJWTFromURL = url.searchParams.get('jwt');

        if (newJWTFromURL) {
            // a login has occurred, and auth has redirected back to this app after credentials have been verified
            validateAndSetJWT(newJWTFromURL, doExpirationCheck);
            const searchParams = new URLSearchParams(window.location.search);
            searchParams.delete('jwt');
            const searchString = searchParams.toString().length > 0 ? `?${searchParams.toString()}` : '';
            const newUrl = `${window.location.protocol}//${window.location.host}${window.location.pathname}${searchString}${window.location.hash}`;
            history.replaceState(null, '', newUrl);
        } else if (jwtFromLocalStorage) {
            // has already authenticated before
            validateAndSetJWT(jwtFromLocalStorage, doExpirationCheck);
        } else {
            // not authenticated at all
            return;
        }
    }, [validateAndSetJWT]);

    // Initialize auth on mount
    useEffect(() => {
        handleLoginRedirect();
    }, [handleLoginRedirect]);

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
