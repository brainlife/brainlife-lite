import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
    initialAuth,
    jwtIsExpired,
    restorePostLoginSearch,
    stashPostLoginSearch,
    stripJwtFromUrl,
    tryParseJWT,
} from './AuthContext.helpers';
import type { IAuth } from './AuthContext.helpers';

function base64UrlEncode(value: object): string {
    return Buffer.from(JSON.stringify(value))
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
}

function createTestJwt(payload: Record<string, unknown>): string {
    return `${base64UrlEncode({ alg: 'HS256', typ: 'JWT' })}.${base64UrlEncode(payload)}.signature`;
}

const validJwt = createTestJwt({
    sub: 42,
    exp: Math.floor(Date.now() / 1000) + 3600,
});

const expiredJwt = createTestJwt({
    sub: 42,
    exp: Math.floor(Date.now() / 1000) - 3600,
});

describe('jwtIsExpired', () => {
    it('returns true when exp is missing', () => {
        expect(jwtIsExpired({ ...initialAuth.payload, exp: undefined })).toBe(true);
    });

    it('returns true when exp is in the past', () => {
        expect(jwtIsExpired({ ...initialAuth.payload, exp: Math.floor(Date.now() / 1000) - 60 })).toBe(true);
    });

    it('returns false when exp is in the future', () => {
        expect(jwtIsExpired({ ...initialAuth.payload, exp: Math.floor(Date.now() / 1000) + 60 })).toBe(false);
    });
});

describe('tryParseJWT', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('returns parsed auth and stores jwt for a valid token', () => {
        const auth = tryParseJWT(validJwt, true);

        expect(auth?.jwt).toBe(validJwt);
        expect(auth?.payload.sub).toBe(42);
        expect(localStorage.getItem('jwt')).toBe(validJwt);
    });

    it('returns null for an expired token when expiration is checked', () => {
        expect(tryParseJWT(expiredJwt, true)).toBeNull();
        expect(localStorage.getItem('jwt')).toBeNull();
    });

    it('returns parsed auth for an expired token when expiration is not checked', () => {
        const auth = tryParseJWT(expiredJwt, false);

        expect(auth?.jwt).toBe(expiredJwt);
        expect(localStorage.getItem('jwt')).toBe(expiredJwt);
    });

    it('returns null for a malformed token', () => {
        expect(tryParseJWT('not-a-jwt', true)).toBeNull();
        expect(localStorage.getItem('jwt')).toBeNull();
    });
});

describe('stashPostLoginSearch / restorePostLoginSearch', () => {
    beforeEach(() => {
        sessionStorage.clear();
        window.history.replaceState({}, '', '/projects?scope=public&tab=home');
    });

    it('stashes the current search string', () => {
        stashPostLoginSearch();

        expect(sessionStorage.getItem('postLoginSearchParams')).toBe('?scope=public&tab=home');
    });

    it('does not stash when search is empty', () => {
        window.history.replaceState({}, '', '/projects');

        stashPostLoginSearch();

        expect(sessionStorage.getItem('postLoginSearchParams')).toBeNull();
    });

    it('restores and removes the stashed search', () => {
        sessionStorage.setItem('postLoginSearchParams', '?scope=public');
        window.history.replaceState({}, '', '/projects');

        restorePostLoginSearch();

        expect(window.location.search).toBe('?scope=public');
        expect(sessionStorage.getItem('postLoginSearchParams')).toBeNull();
    });
});

describe('stripJwtFromUrl', () => {
    beforeEach(() => {
        window.history.replaceState({}, '', '/resources?jwt=token&scope=public');
    });

    it('removes jwt from the url and keeps other query params', () => {
        stripJwtFromUrl();

        expect(window.location.pathname).toBe('/resources');
        expect(window.location.search).toBe('?scope=public');
    });

    it('does nothing when jwt is not in the url', () => {
        window.history.replaceState({}, '', '/resources?scope=public');

        stripJwtFromUrl();

        expect(window.location.search).toBe('?scope=public');
    });
});

describe('resolveInitialAuth', () => {
    const redirectToLogin = vi.fn();
    let resolveInitialAuth: (redirectToLogin?: () => void) => IAuth;

    beforeEach(async () => {
        vi.resetModules();
        localStorage.clear();
        sessionStorage.clear();
        redirectToLogin.mockReset();
        window.history.replaceState({}, '', '/');
        ({ resolveInitialAuth } = await import('./AuthContext.helpers'));
    });

    it('returns initial auth when no jwt is present', () => {
        const auth = resolveInitialAuth(redirectToLogin);

        expect(auth).toEqual(initialAuth);
        expect(redirectToLogin).not.toHaveBeenCalled();
    });

    it('parses a valid jwt from the url, strips it, and does not redirect', () => {
        window.history.replaceState({}, '', `/dashboard?jwt=${encodeURIComponent(validJwt)}&tab=home`);

        const auth = resolveInitialAuth(redirectToLogin);

        expect(auth.jwt).toBe(validJwt);
        expect(auth.payload.sub).toBe(42);
        expect(window.location.search).toBe('?tab=home');
        expect(redirectToLogin).not.toHaveBeenCalled();
    });

    it('restores stashed search params after consuming jwt from the url', () => {
        sessionStorage.setItem('postLoginSearchParams', '?scope=public');
        window.history.replaceState({}, '', `/projects?jwt=${encodeURIComponent(validJwt)}`);

        const auth = resolveInitialAuth(redirectToLogin);

        expect(auth.jwt).toBe(validJwt);
        expect(window.location.pathname).toBe('/projects');
        expect(window.location.search).toBe('?scope=public');
        expect(sessionStorage.getItem('postLoginSearchParams')).toBeNull();
        expect(redirectToLogin).not.toHaveBeenCalled();
    });

    it('keeps stashed search when url jwt is expired so a re-login can restore it', () => {
        sessionStorage.setItem('postLoginSearchParams', '?scope=public');
        window.history.replaceState({}, '', `/projects?jwt=${encodeURIComponent(expiredJwt)}`);

        const auth = resolveInitialAuth(redirectToLogin);

        expect(auth).toEqual(initialAuth);
        expect(sessionStorage.getItem('postLoginSearchParams')).toBe('?scope=public');
        expect(redirectToLogin).toHaveBeenCalledOnce();
    });

    it('parses a valid jwt from localStorage when the url has no jwt', () => {
        localStorage.setItem('jwt', validJwt);

        const auth = resolveInitialAuth(redirectToLogin);

        expect(auth.jwt).toBe(validJwt);
        expect(redirectToLogin).not.toHaveBeenCalled();
    });

    it('prefers the url jwt over localStorage', () => {
        const localJwt = createTestJwt({
            sub: 1,
            exp: Math.floor(Date.now() / 1000) + 3600,
        });
        localStorage.setItem('jwt', localJwt);
        window.history.replaceState({}, '', `/dashboard?jwt=${encodeURIComponent(validJwt)}`);

        const auth = resolveInitialAuth(redirectToLogin);

        expect(auth.jwt).toBe(validJwt);
        expect(auth.payload.sub).toBe(42);
    });

    it('redirects when the url jwt is expired', () => {
        window.history.replaceState({}, '', `/dashboard?jwt=${encodeURIComponent(expiredJwt)}`);

        const auth = resolveInitialAuth(redirectToLogin);

        expect(auth).toEqual(initialAuth);
        expect(window.location.search).toBe('');
        expect(redirectToLogin).toHaveBeenCalledOnce();
    });

    it('redirects when the localStorage jwt is expired', () => {
        localStorage.setItem('jwt', expiredJwt);

        const auth = resolveInitialAuth(redirectToLogin);

        expect(auth).toEqual(initialAuth);
        expect(redirectToLogin).toHaveBeenCalledOnce();
    });

    it('returns the cached result on subsequent calls', () => {
        localStorage.setItem('jwt', validJwt);

        const firstAuth = resolveInitialAuth(redirectToLogin);
        localStorage.setItem('jwt', expiredJwt);

        const secondAuth = resolveInitialAuth(redirectToLogin);

        expect(secondAuth).toBe(firstAuth);
        expect(secondAuth.jwt).toBe(validJwt);
        expect(redirectToLogin).not.toHaveBeenCalled();
    });
});
