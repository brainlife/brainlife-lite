import { jwtDecode } from 'jwt-decode';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export interface IAuth {
    isInitialized: boolean;
    isAuthenticated: boolean;
    jwt: string | undefined;
    payload: {
        exp: number | undefined;
        gids: number[] | undefined;
        iat: number | undefined;
        iss: string | undefined;
        profile:
            | {
                  username: string;
                  email: string;
                  fullname: string;
                  aup: string; // date time string
              }
            | undefined;
        scopes:
            | {
                  brainlife: string[];
              }
            | undefined;
        sub: number | undefined;
    };
}

function useAuth() {
    const router = useNavigate();
    const [payload, setPayload] = useState<IAuth>({
        isInitialized: false,
        isAuthenticated: false,
        jwt: undefined,
        payload: {
            exp: undefined,
            gids: undefined,
            iat: undefined,
            iss: undefined,
            profile: undefined,
            scopes: undefined,
            sub: undefined,
        },
    });

    useEffect(() => {
        try {
            const jwt = localStorage.getItem('jwt');
            const decoded = jwtDecode(jwt || '');
            setPayload({
                isInitialized: true,
                isAuthenticated: !!jwt,
                jwt: jwt || undefined,
                payload: decoded as IAuth['payload'],
            });
        } catch (e) {
            console.error('Could not parse JWT');
            router('/notallowed');
        }
    }, [router]);

    return payload;
}

export default useAuth;
