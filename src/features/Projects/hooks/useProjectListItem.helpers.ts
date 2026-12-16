import { IDataType } from '@/domains/datatype/Datatype.model';
import { IDatatypesMap } from '@/domains/datatype/datatypeQueries';
import { IProject } from '@/domains/project/Project.model';
import { getId } from '@/lib/mongoId';

export type ProjectMembershipRole = 'owner' | 'admin' | 'member' | 'guest';

export function getProjectMembershipRole(project: IProject, userSub: string | undefined): ProjectMembershipRole | null {
    if (!userSub) return null;
    if (project.user_id === userSub) return 'owner';
    if (project.admins?.includes(userSub)) return 'admin';
    if (project.members?.includes(userSub)) return 'member';
    if (project.guests?.includes(userSub)) return 'guest';
    return null;
}

export function formatProjectDate(dateString: string | undefined): string | undefined {
    if (!dateString) return undefined;
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return undefined;
    return date.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

type ProjectDatasetStats = IProject['stats']['datasets'];

export function resolveProjectDatatypes(
    datatypesDetail: ProjectDatasetStats['datatypes_detail'],
    datatypeIds: ProjectDatasetStats['datatypes'],
    datatypesMap: IDatatypesMap | undefined
): IDataType[] {
    const resolvedById = new Map<string, IDataType>();

    (datatypesDetail || []).forEach((detail) => {
        const datatypeId = typeof detail.type === 'string' ? detail.type : detail.type?._id;
        if (!datatypeId || resolvedById.has(datatypeId)) return;

        const fromMap = datatypesMap?.get(datatypeId)?.datatype;
        if (fromMap) {
            resolvedById.set(datatypeId, fromMap);
            return;
        }

        if (typeof detail.type === 'object' && detail.type?.name) {
            resolvedById.set(datatypeId, detail.type as IDataType);
        }
    });

    (datatypeIds || []).forEach((datatypeId) => {
        if (!datatypeId || resolvedById.has(datatypeId)) return;
        const fromMap = datatypesMap?.get(datatypeId)?.datatype;
        if (fromMap) resolvedById.set(datatypeId, fromMap);
    });

    return Array.from(resolvedById.values()).sort((left, right) =>
        (left.name ?? '').localeCompare(right.name ?? '', undefined, { sensitivity: 'base' })
    );
}

export function resolveProjectAppNames(apps: IProject['stats']['apps'] | undefined): string[] {
    const labelsById = new Map<string, string>();

    (apps || []).forEach((entry) => {
        const appId = getId(entry.app) || entry.task?._id || entry._id;
        if (!appId || labelsById.has(appId)) return;

        const appName =
            (typeof entry.app === 'object' && entry.app?.name) || entry.task?.name || `App ${appId.slice(-6)}`;
        labelsById.set(appId, appName);
    });

    return Array.from(labelsById.values()).sort((left, right) =>
        left.localeCompare(right, undefined, { sensitivity: 'base' })
    );
}
