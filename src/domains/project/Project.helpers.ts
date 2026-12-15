import { IProject } from './Project.model';

export const usesS3Storage = (project: IProject | undefined | null) => {
    if (!project) return false;
    return project.storage === 's3' || project.storage === 's3fs';
};

type UserProjectBuckets = { iOwn: IProject[]; adminOf: IProject[]; memberOf: IProject[]; guestOf: IProject[] };

/** All of the user's projects once, most recently updated first. */
export function flattenUserProjects(buckets: UserProjectBuckets | undefined): IProject[] {
    if (!buckets) return [];
    const byId = new Map<string, IProject>();
    for (const project of [...buckets.iOwn, ...buckets.adminOf, ...buckets.memberOf, ...buckets.guestOf]) {
        if (project._id && !byId.has(project._id)) byId.set(project._id, project);
    }
    const updated = (project: IProject) => new Date(project.update_date || project.create_date || 0).valueOf();
    return [...byId.values()].sort((a, b) => updated(b) - updated(a));
}

export function memberOrGuestProjects(projects: IProject[], userId: string | undefined): IProject[] {
    if (!userId) return [];
    return projects.filter(
        (project) =>
            project.user_id !== userId &&
            !(project.admins ?? []).includes(userId) &&
            ((project.members ?? []).includes(userId) || (project.guests ?? []).includes(userId))
    );
}
