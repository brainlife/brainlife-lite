import axiosInstance from './axios.config';
import { clearSwitchUserJwt, isSwitchUserActive, SU_JWT_STORAGE_KEY } from '@/features/Admin/switchUser.helpers';
import { IProfile } from '@/domains/user/userQueries';
import { jwtDecode } from 'jwt-decode';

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

export const initialAuth: IAuth = {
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

const POST_LOGIN_SEARCH_KEY = 'postLoginSearchParams';

export const stashPostLoginSearch = () => {
    const search = window.location.search;
    if (!search) return;
    sessionStorage.setItem(POST_LOGIN_SEARCH_KEY, search);
};

export const restorePostLoginSearch = () => {
    const search = sessionStorage.getItem(POST_LOGIN_SEARCH_KEY);
    if (search === null) return;
    sessionStorage.removeItem(POST_LOGIN_SEARCH_KEY);
    const newUrl = `${window.location.protocol}//${window.location.host}${window.location.pathname}${search}${window.location.hash}`;
    history.replaceState(null, '', newUrl);
};

export const redirectToBrainlifeLogin = () => {
    // Auth appends `?jwt=…` to the callback, so omit search from the URL we send.
    stashPostLoginSearch();
    const redirectURL = `${window.location.origin}${window.location.pathname}`;
    window.location.href = `${import.meta.env.VITE_AUTH_URL_LOGIN ?? 'https://brainlife.io/auth/#!/signin'}?app=connects&callback=${encodeURIComponent(redirectURL)}`;
};

/** Platform administrators carry the warehouse `admin` scope; the Admin menu uses the same rule. */
export const isPlatformAdmin = (payload: Pick<IAuth['payload'], 'scopes'>) =>
    payload.scopes?.warehouse?.includes('admin') ?? false;

export const jwtIsExpired = (jwtPayload: IAuth['payload']) => {
    if (!jwtPayload.exp) return true;
    return Date.now() >= jwtPayload.exp * 1000;
};

export const tryParseJWT = (jwt: string, doExpirationCheck: boolean): IAuth | null => {
    try {
        const decoded: IAuth['payload'] = jwtDecode(jwt);
        if (doExpirationCheck && jwtIsExpired(decoded)) {
            return null;
        }
        localStorage.setItem('jwt', jwt);
        return { jwt, payload: decoded };
    } catch (e) {
        console.error(`Could not parse JWT`, e);
        return null;
    }
};

export const stripJwtFromUrl = () => {
    const searchParams = new URLSearchParams(window.location.search);
    if (!searchParams.has('jwt')) return;

    searchParams.delete('jwt');
    const searchString = searchParams.toString().length > 0 ? `?${searchParams.toString()}` : '';
    const newUrl = `${window.location.protocol}//${window.location.host}${window.location.pathname}${searchString}${window.location.hash}`;
    history.replaceState(null, '', newUrl);
};

let resolvedInitialAuth: IAuth | undefined;

export const resolveInitialAuth = (redirectToLogin: () => void = redirectToBrainlifeLogin): IAuth => {
    if (resolvedInitialAuth !== undefined) {
        return resolvedInitialAuth;
    }

    const doExpirationCheck = true;
    const jwtFromLocalStorage = localStorage.getItem('jwt');
    const jwtFromURL = new URLSearchParams(window.location.search).get('jwt');

    if (jwtFromURL) {
        const auth = tryParseJWT(jwtFromURL, doExpirationCheck);
        stripJwtFromUrl();
        if (auth) {
            restorePostLoginSearch();
            resolvedInitialAuth = auth;
            return auth;
        }
        localStorage.removeItem('jwt');
        redirectToLogin();
        resolvedInitialAuth = initialAuth;
        return initialAuth;
    }

    if (jwtFromLocalStorage) {
        const auth = tryParseJWT(jwtFromLocalStorage, doExpirationCheck);
        if (auth) {
            resolvedInitialAuth = auth;
            return auth;
        }
        localStorage.removeItem('jwt');
        redirectToLogin();
        resolvedInitialAuth = initialAuth;
        return initialAuth;
    }

    resolvedInitialAuth = initialAuth;
    return initialAuth;
};

let inFlightJwtRefresh = false;

const REFRESH_URL = `${import.meta.env.VITE_AUTH_API_URL}refresh`;

async function refreshSwitchUserJwt() {
    if (!isSwitchUserActive()) return;

    const suJwt = localStorage.getItem(SU_JWT_STORAGE_KEY);
    if (!suJwt) return;

    try {
        const res = await axiosInstance.post<{ jwt: string }>(
            REFRESH_URL,
            {},
            { headers: { Authorization: `Bearer ${suJwt}` } }
        );
        if (res.data.jwt) {
            localStorage.setItem(SU_JWT_STORAGE_KEY, res.data.jwt);
        }
    } catch {
        clearSwitchUserJwt();
    }
}

export async function performJwtRefresh(applyJwt: (jwt: string) => void): Promise<void> {
    if (inFlightJwtRefresh) return;

    inFlightJwtRefresh = true;
    try {
        if (!localStorage.getItem('jwt')) return;

        await refreshSwitchUserJwt();

        try {
            const res = await axiosInstance.post<{ jwt: string }>(REFRESH_URL, {
                headers: { Authorization: `Bearer ${localStorage.getItem('jwt')}` },
            });
            if (res.data.jwt) {
                applyJwt(res.data.jwt);
            }
        } catch (error) {
            redirectToBrainlifeLogin();
            throw error;
        }
    } finally {
        inFlightJwtRefresh = false;
    }
}
