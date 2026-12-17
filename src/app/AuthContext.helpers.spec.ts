import { isPlatformAdmin, redirectToBrainlifeLogin } from './AuthContext.helpers';

describe('redirectToBrainlifeLogin', () => {
    const original = window.location;
    let href = '';

    beforeEach(() => {
        href = '';
        Object.defineProperty(window, 'location', {
            configurable: true,
            value: {
                origin: 'http://localhost:8080',
                pathname: '/projects',
                search: '',
                set href(value: string) {
                    href = value;
                },
                get href() {
                    return href;
                },
            },
        });
    });

    afterEach(() => {
        Object.defineProperty(window, 'location', { configurable: true, value: original });
        vi.unstubAllEnvs();
    });

    it('uses the login address from settings (a local install)', () => {
        vi.stubEnv('VITE_AUTH_URL_LOGIN', 'http://localhost:8080/auth/#!/signin');
        redirectToBrainlifeLogin();
        expect(href).toBe(
            'http://localhost:8080/auth/#!/signin?app=connects&callback=' +
                encodeURIComponent('http://localhost:8080/projects')
        );
    });
});

describe('isPlatformAdmin', () => {
    it('is true only with the warehouse admin scope', () => {
        expect(isPlatformAdmin({ scopes: { warehouse: ['user', 'admin'] } })).toBe(true);
        expect(isPlatformAdmin({ scopes: { warehouse: ['user'] } })).toBe(false);
        expect(isPlatformAdmin({ scopes: { auth: ['admin'] } })).toBe(false);
        expect(isPlatformAdmin({ scopes: undefined })).toBe(false);
    });
});
