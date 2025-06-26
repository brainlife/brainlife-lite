import { jwtDecode, JwtPayload } from 'jwt-decode';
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
    window.location.href = `https://brainlife.io/auth/#!/signin?app=lite&callback=${encodeURIComponent(redirectURL)}`;
    // window.location.href = `${import.meta.env.VITE_AUTH_URL_LOGIN}?auth_redirect=${redirectURL}&app=lite`;
};

const jwtIsExpired = (jwtPayload: JwtPayload) => {
    if (!jwtPayload.exp) return true;
    return Date.now() >= jwtPayload.exp * 1000;
};

const handleJWT = (jwt: string) => {
    try {
        const decoded = jwtDecode(jwt);
        if (jwtIsExpired(decoded)) {
            redirectToBrainlifeLogin();
            return;
        }
        localStorage.setItem('jwt', jwt);
        auth.isInitialized = true;
        auth.isAuthenticated = !!jwt;
        auth.jwt = jwt;
        auth.payload = decoded as IAuth['payload'];

        setJWTInAxios(jwt);
    } catch (e) {
        console.error(`Could not parse JWT`, e);
        alert('Malformed JWT');
        redirectToBrainlifeLogin();
    }
};

const handleJWTNoExpirationCheck = (jwt: string) => {
    try {
        const decoded = jwtDecode(jwt);
        localStorage.setItem('jwt', jwt);
        auth.isAuthenticated = !!jwt;
        auth.jwt = jwt;
        auth.payload = decoded as IAuth['payload'];

        setJWTInAxios(jwt);
    } catch (e) {
        console.error(`Could not parse JWT`, e);
        alert('Malformed JWT');
        redirectToBrainlifeLogin();
    }
};

const updateAuthDev = () => {
    auth.isInitialized = true;
    const url = new URL(window.location.href);
    const jwtFromLocalStorage = localStorage.getItem('jwt');
    localStorage.removeItem('jwt');
    const newJWTFromURL = url.searchParams.get('jwt');

    if (newJWTFromURL) {
        // a login has occurred, and auth has redirected back to this app after credentials have been verified
        handleJWTNoExpirationCheck(newJWTFromURL);
        const searchParams = new URLSearchParams(window.location.search);
        searchParams.delete('jwt');
        const searchString = searchParams.toString().length > 0 ? `?${searchParams.toString()}` : '';
        const newUrl = `${window.location.protocol}//${window.location.host}${window.location.pathname}${searchString}${window.location.hash}`;
        history.replaceState(null, '', newUrl);
    } else if (jwtFromLocalStorage) {
        // has already authenticated before
        handleJWTNoExpirationCheck(jwtFromLocalStorage);
    } else {
        // not authenticated at all
        return;
    }
};

const updateAuth = () => {
    auth.isInitialized = true;
    const url = new URL(window.location.href);
    const jwtFromLocalStorage = localStorage.getItem('jwt');
    localStorage.removeItem('jwt');
    const newJWTFromURL = url.searchParams.get('jwt');

    if (newJWTFromURL) {
        // a login has occurred, and auth has redirected back to this app after credentials have been verified
        handleJWT(newJWTFromURL);
        const searchParams = new URLSearchParams(window.location.search);
        searchParams.delete('jwt');
        const searchString = searchParams.toString().length > 0 ? `?${searchParams.toString()}` : '';
        const newUrl = `${window.location.protocol}//${window.location.host}${window.location.pathname}${searchString}${window.location.hash}`;
        history.replaceState(null, '', newUrl);
    } else if (jwtFromLocalStorage) {
        // has already authenticated before
        handleJWT(jwtFromLocalStorage);
    } else {
        // not authenticated at all
        return;
    }
};

export { getAuth, updateAuth, updateAuthDev, redirectToBrainlifeLogin };
