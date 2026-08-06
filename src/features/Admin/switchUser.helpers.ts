export const SU_JWT_STORAGE_KEY = 'su-jwt';

export function isSwitchUserActive(): boolean {
    return !!localStorage.getItem(SU_JWT_STORAGE_KEY);
}

/** Store the current JWT (once) and install the impersonation JWT. */
export function beginSwitchUser(impersonationJwt: string): void {
    const currentJwt = localStorage.getItem('jwt');
    if (currentJwt && !localStorage.getItem(SU_JWT_STORAGE_KEY)) {
        localStorage.setItem(SU_JWT_STORAGE_KEY, currentJwt);
    }
    localStorage.setItem('jwt', impersonationJwt);
}

/** Restore the original admin JWT. Returns false if there was nothing to restore. */
export function exitSwitchUser(): boolean {
    const originalJwt = localStorage.getItem(SU_JWT_STORAGE_KEY);
    if (!originalJwt) return false;
    localStorage.setItem('jwt', originalJwt);
    localStorage.removeItem(SU_JWT_STORAGE_KEY);
    return true;
}

export function clearSwitchUserJwt(): void {
    localStorage.removeItem(SU_JWT_STORAGE_KEY);
}
