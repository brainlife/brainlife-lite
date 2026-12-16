import { expect, it } from 'vitest';
import { organizationRole, projectRoleLabel, roleLabel, roleWords } from './organizationRoles';

it('reads the role from the list shape and the object shapes', () => {
    expect(organizationRole({ roles: [{ role: 'admin', members: ['7'] }] }, '7')).toBe('admin');
    expect(organizationRole({ roles: { staffs: ['7'] } }, '7')).toBe('staff');
    expect(organizationRole({ roles: { member: [7] } }, '7')).toBe('member');
    expect(organizationRole({ roles: [{ role: 'admin', members: ['8'] }] }, '7')).toBeNull();
    expect(organizationRole(undefined, '7')).toBeNull();
    expect(organizationRole({ roles: [] }, undefined)).toBeNull();
});

it('treats the owner as administrator', () => {
    expect(organizationRole({ owner: 7, roles: [] }, '7')).toBe('admin');
    expect(organizationRole({ owner: '8', roles: [{ role: 'member', members: ['7'] }] }, '7')).toBe('member');
});

it('takes the strongest role', () => {
    const roles = [
        { role: 'member', members: ['7'] },
        { role: 'admin', members: ['7'] },
    ];
    expect(organizationRole({ roles }, '7')).toBe('admin');
});

it('words roles by kind', () => {
    expect(roleWords('center', 'admin')).toBe('center administrator');
    expect(roleWords('lab', 'member')).toBe('lab member');
    expect(roleWords('center', null)).toBeNull();
    expect(roleLabel('center', 'staff', false)).toBe('You: center staff');
    expect(roleLabel('lab', 'admin', true)).toBe('You: lab administrator');
    expect(roleLabel('lab', null, true)).toBe('You: platform administrator');
    expect(roleLabel('lab', null, false)).toBeNull();
});

it('words the project role and where it comes from', () => {
    const base = { isAdmin: false, isMember: false, isGuest: false, isPlatformAdmin: false };
    expect(projectRoleLabel({ ...base, isAdmin: true })).toBe('You: project admin');
    expect(projectRoleLabel({ ...base, isAdmin: true, viaLab: 'Example Lab' })).toBe(
        'You: project admin (via Example Lab)'
    );
    expect(projectRoleLabel({ ...base, isMember: true })).toBe('You: project member');
    expect(projectRoleLabel({ ...base, isGuest: true })).toBe('You: guest');
    expect(projectRoleLabel({ ...base, isPlatformAdmin: true })).toBe('You: platform administrator');
    expect(projectRoleLabel(base)).toBeNull();
});
