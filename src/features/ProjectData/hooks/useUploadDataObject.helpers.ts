import { IDataType } from '@/models/App.model';
import { ITask } from '@/models/Instance.model';
import { FMAP_DATATYPE_ID, FMAP_SUBTYPES, SIDECAR_FILE } from '../ProjectData.consts';

export type IUploadFile = NonNullable<IDataType['files']>[number];

export interface IFinalizeUploadInput {
    taskId: string;
    datatypeId: string;
    description: string;
    uploadedFileIds: string[];
    datatypeTags: string[];
    annotations: string[];
    subject: string;
    session: string;
    sidecarText: string;
}

/** The files a user supplies for a datatype. The fmap datatype only needs the files of its selected sub-type. */
export function getUploadFiles(datatype: IDataType | null, fmapSubtypeIndex: number): IUploadFile[] {
    if (!datatype) return [];
    const files = datatype.files ?? [];
    if (datatype._id === FMAP_DATATYPE_ID) {
        const subtype = FMAP_SUBTYPES[fmapSubtypeIndex] ?? FMAP_SUBTYPES[0];
        return [...files.filter((file) => file.id && subtype.fileIds.includes(file.id)), SIDECAR_FILE];
    }
    return [...files, SIDECAR_FILE];
}

export function hasAllRequiredFiles(files: IUploadFile[], uploadedFileIds: string[]): boolean {
    return files.every((file) => !file.required || (file.id && uploadedFileIds.includes(file.id)));
}

export function isValidSidecar(sidecarText: string): boolean {
    if (!sidecarText.trim()) return true;
    try {
        JSON.parse(sidecarText);
        return true;
    } catch {
        return false;
    }
}

export function buildFinalizeUploadPayload({
    taskId,
    datatypeId,
    description,
    uploadedFileIds,
    datatypeTags,
    annotations,
    subject,
    session,
    sidecarText,
}: IFinalizeUploadInput) {
    const sidecar: Record<string, unknown> = sidecarText.trim() ? JSON.parse(sidecarText) : {};
    const meta = Object.fromEntries(
        Object.entries({ subject, session, ...sidecar }).filter(([, value]) => value !== '')
    );
    return {
        task: taskId,
        subdir: 'upload',
        datatype: datatypeId,
        desc: description,
        fileids: uploadedFileIds,
        datatype_tags: datatypeTags,
        meta,
        tags: annotations,
    };
}

export function filterUploadDatatypes(datatypes: IDataType[], query: string): IDataType[] {
    const needle = query.trim().toLowerCase();
    if (!needle) return datatypes;
    return datatypes.filter(
        (datatype) =>
            (datatype.name ?? '').toLowerCase().includes(needle) || (datatype.desc ?? '').toLowerCase().includes(needle)
    );
}

/** The dataset registered by the archive task that follows the given validation task, if this task is that archive. */
export function getArchivedDatasetId(task: ITask, validationTaskId: string): string | undefined {
    if (task.service !== 'brainlife/app-archive') return undefined;
    if (!task.deps_config?.some((dep) => dep.task === validationTaskId)) return undefined;
    return task.config?.datasets?.[0]?.dataset_id;
}
