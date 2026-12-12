import { IDataType } from '@/domains/app/App.model';

export type DatatypeFileKind = 'file' | 'directory';

export type DatatypeFileDraft = {
    _id?: string;
    ext?: string;
    id: string;
    desc: string;
    required: boolean;
    kind: DatatypeFileKind;
    name: string;
};

export type DatatypeTagDraft = {
    datatype_tag: string;
    desc: string;
};

export type DatatypeEditDraft = {
    _id: string;
    name: string;
    desc: string;
    readme: string;
    admins: string[];
    files: DatatypeFileDraft[];
    datatype_tags: DatatypeTagDraft[];
    validator: string;
    validator_branch: string;
    groupAnalysis: boolean;
    uis: string[];
    samples: string[];
    bidsText: string;
};

export type DatatypeUpdateBody = {
    name: string;
    desc: string;
    readme: string;
    admins: string[];
    files: {
        _id?: string;
        ext?: string;
        id: string;
        desc: string;
        required: boolean;
        filename?: string;
        dirname?: string;
    }[];
    datatype_tags: DatatypeTagDraft[];
    validator: string;
    validator_branch: string;
    groupAnalysis: boolean;
    uis: string[];
    samples: string[];
    bids: IDataType['bids'] | null;
};

function fileKindAndName(file: NonNullable<IDataType['files']>[number]): { kind: DatatypeFileKind; name: string } {
    if (file.dirname && !file.filename) return { kind: 'directory', name: file.dirname };
    return { kind: 'file', name: file.filename || '' };
}

export function toDatatypeEditDraft(datatype: IDataType): DatatypeEditDraft | null {
    if (!datatype._id) return null;

    return {
        _id: datatype._id,
        name: datatype.name || '',
        desc: datatype.desc || '',
        readme: datatype.readme || '',
        admins: [...(datatype.admins ?? [])],
        files: (datatype.files ?? []).map((file) => {
            const { kind, name } = fileKindAndName(file);
            return {
                ...(file._id ? { _id: file._id } : {}),
                ...(file.ext ? { ext: file.ext } : {}),
                id: file.id || '',
                desc: file.desc || '',
                required: !!file.required,
                kind,
                name,
            };
        }),
        datatype_tags: (datatype.datatype_tags ?? []).map((tag) => {
            if (typeof tag === 'string') return { datatype_tag: tag, desc: '' };
            return { datatype_tag: tag.datatype_tag || '', desc: tag.desc || '' };
        }),
        validator: datatype.validator || '',
        validator_branch: datatype.validator_branch || '',
        groupAnalysis: !!datatype.groupAnalysis,
        uis: (datatype.uis ?? []).map((ui) => (typeof ui === 'string' ? ui : ui._id)).filter(Boolean),
        samples: (datatype.samples ?? []).filter(Boolean),
        bidsText: datatype.bids ? JSON.stringify(datatype.bids, null, 4) : '',
    };
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === 'string' && value.trim().length > 0;
}

function validateBidsExport(value: unknown): string | null {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
        return 'BIDS export must be a JSON object';
    }

    const bids = value as Record<string, unknown>;
    if (!isNonEmptyString(bids.derivatives)) return 'BIDS export derivatives must be a non-empty string';
    if (!Array.isArray(bids.maps)) return 'BIDS export maps must be an array';

    for (let index = 0; index < bids.maps.length; index++) {
        const map = bids.maps[index];
        const label = `BIDS map ${index + 1}`;
        if (!map || typeof map !== 'object' || Array.isArray(map)) return `${label} must be an object`;

        const entry = map as Record<string, unknown>;
        if (!isNonEmptyString(entry.src)) return `${label} needs a non-empty src`;
        if (!isNonEmptyString(entry.dest)) return `${label} needs a non-empty dest`;
        if (entry.json !== undefined && typeof entry.json !== 'string') return `${label} json must be a string`;
    }

    return null;
}

export function validateDatatypeEditDraft(draft: DatatypeEditDraft): string | null {
    if (!draft.name.trim()) return 'Please enter a datatype name';
    if (!draft.admins.some((adminId) => adminId.trim())) return 'Please select at least one administrator';

    const validator = draft.validator.trim();
    if (validator && !validator.startsWith('brainlife/validator-')) {
        return 'Validator must start with brainlife/validator-';
    }

    const fileIds = new Set<string>();
    for (const file of draft.files) {
        const id = file.id.trim();
        if (!id) return 'Each file or directory needs an id';
        if (id.includes('.')) return `Datatype file id (${id}) must not contain a period`;
        if (fileIds.has(id)) return `Datatype file id (${id}) must be unique`;
        fileIds.add(id);
        if (!file.name.trim()) return 'Specify a filename or directory name for each entry';
    }

    const bidsText = draft.bidsText.trim();
    if (bidsText) {
        try {
            return validateBidsExport(JSON.parse(bidsText));
        } catch {
            return 'BIDS export is not valid JSON';
        }
    }

    return null;
}

export function toDatatypeUpdateBody(draft: DatatypeEditDraft): DatatypeUpdateBody {
    const bidsText = draft.bidsText.trim();

    return {
        name: draft.name.trim(),
        desc: draft.desc,
        readme: draft.readme,
        admins: draft.admins,
        files: draft.files.map((file) => ({
            ...(file._id ? { _id: file._id } : {}),
            ...(file.ext ? { ext: file.ext } : {}),
            id: file.id.trim(),
            desc: file.desc,
            required: file.required,
            ...(file.kind === 'directory' ? { dirname: file.name.trim() } : { filename: file.name.trim() }),
        })),
        datatype_tags: draft.datatype_tags
            .map((tag) => ({ datatype_tag: tag.datatype_tag.trim(), desc: tag.desc }))
            .filter((tag) => tag.datatype_tag),
        validator: draft.validator.trim(),
        validator_branch: draft.validator_branch.trim(),
        groupAnalysis: draft.groupAnalysis,
        uis: draft.uis,
        samples: draft.samples,
        bids: bidsText ? (JSON.parse(bidsText) as IDataType['bids']) : null,
    };
}
