export type OrganizationRole = 'admin' | 'staff' | 'member';
export type OrganizationRoles =
    | { role: string; members: (string | number)[] }[]
    | Partial<Record<string, (string | number)[]>>;

const ORDER: OrganizationRole[] = ['admin', 'staff', 'member'];
const PLURAL: Record<OrganizationRole, string> = { admin: 'admins', staff: 'staffs', member: 'members' };
// a lab's or center's admin role is its director, the staff role its manager
const WORD: Record<OrganizationRole, string> = { admin: 'director', staff: 'manager', member: 'member' };

function holds(roles: OrganizationRoles | undefined, role: OrganizationRole, userId: string): boolean {
    if (!roles) return false;
    const ids = Array.isArray(roles)
        ? roles.filter((r) => r.role === role).flatMap((r) => r.members)
        : [...(roles[role] ?? []), ...(roles[PLURAL[role]] ?? [])];
    return ids.some((id) => String(id) === userId);
}

/** The user's strongest role in an organization (admin, then staff, then member), from auth's roles. */
export function organizationRole(
    organization: { roles?: OrganizationRoles; owner?: string | number | null } | null | undefined,
    userId: string | undefined
): OrganizationRole | null {
    if (!organization || !userId) return null;
    // like auth and the warehouse, the owner counts as an administrator
    if (organization.owner != null && String(organization.owner) === userId) return 'admin';
    return ORDER.find((role) => holds(organization.roles, role, userId)) ?? null;
}

/** "center director", "lab manager", "lab member"; null when the viewer has no role and is not a platform administrator. */
export function roleWords(kind: 'lab' | 'center', role: OrganizationRole | null): string | null {
    return role ? `${kind} ${WORD[role]}` : null;
}

/** "You: lab director", or "You: platform administrator" for a platform admin without a role. */
export function roleLabel(
    kind: 'lab' | 'center',
    role: OrganizationRole | null,
    platformAdmin: boolean
): string | null {
    if (role) return `You: ${roleWords(kind, role)}`;
    return platformAdmin ? 'You: platform administrator' : null;
}

/** "You: project admin", with the lab it comes from when the viewer is that lab's administrator. */
export function projectRoleLabel(args: {
    isAdmin: boolean;
    isMember: boolean;
    isGuest: boolean;
    isPlatformAdmin: boolean;
    viaLab?: string | null;
}): string | null {
    if (args.isAdmin) return `You: project admin${args.viaLab ? ` (via ${args.viaLab})` : ''}`;
    if (args.isMember) return 'You: project member';
    if (args.isGuest) return 'You: guest';
    return args.isPlatformAdmin ? 'You: platform administrator' : null;
}
