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

const redirectToBrainlifeLogin = () => {
    const redirectURL = encodeURIComponent(window.location.pathname);
    window.location.href = `${import.meta.env.VITE_AUTH_URL}?auth_redirect=${redirectURL}&app=lite`;
    return;
};

const updateAuth = () => {
    try {
        const jwt = localStorage.getItem('jwt');
        if (!jwt) {
            redirectToBrainlifeLogin();
            return;
        }
        const decoded = jwtDecode(jwt);

        if (decoded?.exp && Date.now() >= decoded.exp * 1000) {
            redirectToBrainlifeLogin();
            return;
        }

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
