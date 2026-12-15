import { getUserLabel } from './UsersSelector.helpers';

describe('getUserLabel', () => {
    it('formats fullname and email when both are present', () => {
        expect(getUserLabel({ sub: 101, fullname: 'Ada Author', email: 'ada@example.com' })).toBe(
            'Ada Author <ada@example.com>'
        );
    });

    it('falls back through username, email, sub, then unknown', () => {
        expect(getUserLabel({ sub: 42, username: 'ada' })).toBe('ada');
        expect(getUserLabel({ sub: 42, email: 'ada@example.com' })).toBe('ada@example.com');
        expect(getUserLabel({ sub: 42 })).toBe('42');
        expect(getUserLabel({})).toBe('Unknown user');
    });
});
