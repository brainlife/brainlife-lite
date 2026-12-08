import { createContext } from 'react';
import { IAuth } from './AuthContext.helpers';

export interface IAuthContext {
    auth: IAuth;
    validateAndSetJWT: (jwt: string, doExpirationCheck: boolean) => void;
    clearAuth: () => void;
    refreshJwt: () => Promise<void>;
}

export const AuthContext = createContext<IAuthContext | undefined>(undefined);
