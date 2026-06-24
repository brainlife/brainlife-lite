import { IApp, IDataType } from '@/models/App.model';
import { getId } from '@/utils/common';

type AppInputOutput = {
    datatype?: string | IDataType;
    datatype_tags?: string[];
};

export function getSchemaDatatypeTags(datatype: IDataType | undefined): string[] {
    if (!datatype?.datatype_tags) return [];
    const tags = datatype.datatype_tags
        .map((tag) => (typeof tag === 'string' ? tag : tag.datatype_tag))
        .filter((tag): tag is string => !!tag);
    return [...new Set(tags)];
}

export function aggregateDatatypeTagsFromApps(
    datatypesMap: Map<string, IDataType>,
    apps: Pick<IApp, 'inputs' | 'outputs'>[]
) {
    const addTagsFromInputOutput = (io: AppInputOutput) => {
        const datatypeId = getId(io.datatype);
        if (!datatypeId || !io.datatype_tags?.length) return;

        const datatype = datatypesMap.get(datatypeId);
        if (!datatype) return;

        const tagSet = new Set(datatype._tags ?? getSchemaDatatypeTags(datatype));
        for (const tag of io.datatype_tags) {
            tagSet.add(tag);
        }
        datatype._tags = [...tagSet];
    };

    for (const app of apps) {
        app.inputs?.forEach(addTagsFromInputOutput);
        app.outputs?.forEach(addTagsFromInputOutput);
    }
}

export function buildDatatypesMap(datatypes: IDataType[]): Map<string, IDataType> {
    const datatypesMap = new Map<string, IDataType>();
    for (const datatype of datatypes) {
        if (!datatype?._id) continue;
        datatypesMap.set(datatype._id, {
            ...datatype,
            _tags: getSchemaDatatypeTags(datatype),
        });
    }
    return datatypesMap;
}

export function getDatatypeTagOptions(datatype: IDataType | undefined): string[] {
    if (!datatype) return [];
    const tags = datatype._tags?.length ? datatype._tags : getSchemaDatatypeTags(datatype);
    return [...tags].sort((a, b) => a.localeCompare(b));
}
