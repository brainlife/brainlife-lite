import { jwtDecode } from 'jwt-decode';
import { setJWTInAxios } from './axios.config';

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

const auth: IAuth = {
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
};

const getAuth = (): IAuth => {
    return {
        ...auth,
        payload: {
            ...auth.payload,
        },
    };
};

const updateAuth = () => {
    try {
        const jwt = localStorage.getItem('jwt');
        if (!jwt) return;
        const decoded = jwtDecode(jwt);

        auth.isInitialized = true;
        auth.isAuthenticated = !!jwt;
        auth.jwt = jwt;
        auth.payload = decoded as IAuth['payload'];

        setJWTInAxios(jwt);
    } catch (e) {
        console.error(`Could not parse JWT`, e);
    }
};

export { getAuth, updateAuth };
