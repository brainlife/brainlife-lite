import { IDataType } from '@/domains/datatype/Datatype.model';
import { IApp } from '@/domains/app/App.model';

export const POPULAR_DATATYPE_COUNT = 6;

export function collectRequiredIoDatatypes(apps: IApp[], limit = POPULAR_DATATYPE_COUNT): IDataType[] {
    const datatypesById = new Map<string, IDataType>();

    for (const app of apps) {
        if (datatypesById.size >= limit) break;
        if (app.deprecated_by || app.removed) continue;

        for (const entry of [...(app.inputs ?? []), ...(app.outputs ?? [])]) {
            if (datatypesById.size >= limit) break;
            if (entry.optional) continue;
            if (!entry.datatype || typeof entry.datatype === 'string') continue;

            const datatypeId = entry.datatype._id;
            if (!datatypeId || datatypesById.has(datatypeId)) continue;
            datatypesById.set(datatypeId, entry.datatype);
        }
    }

    return Array.from(datatypesById.values()).sort((left, right) =>
        (left.name ?? '').localeCompare(right.name ?? '', undefined, { sensitivity: 'base' })
    );
}
