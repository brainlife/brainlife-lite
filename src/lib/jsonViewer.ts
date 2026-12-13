import type { IDataType } from '@/domains/datatype/Datatype.model';

export const JSON_VIEWER_UI = 'json';
export type JsonViewerFile = { name: string; url: string };

export function isJsonViewerFile(path: string) {
    return /\.json(?:ld)?$/i.test(path.split(/[?#]/)[0]);
}

// Task output mappings use datatype file IDs, while archived files use canonical filenames.
export function jsonTaskFiles(datatype?: IDataType, files?: Record<string, unknown> | null) {
    const names = new Set<string>();
    for (const definition of datatype?.files || []) {
        if (definition.dirname) continue;
        const mapped = definition.id ? files?.[definition.id] : undefined;
        const name = typeof mapped === 'string' && mapped ? mapped : definition.filename;
        if (name && (isJsonViewerFile(name) || isJsonViewerFile(definition.filename || ''))) names.add(name);
    }
    // Some outputs supply file mappings before datatype metadata is available.
    for (const value of Object.values(files || {})) {
        if (typeof value === 'string' && isJsonViewerFile(value)) names.add(value);
    }
    return [...names];
}
