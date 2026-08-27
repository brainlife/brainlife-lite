export const getId = <T extends { _id?: string }>(obj: T | string | undefined) => {
    return typeof obj === 'string' ? obj : obj?._id;
};

export function formatSubjectSession(subject?: string, session?: string): string {
    return [subject, session].filter(Boolean).join(' / ');
}

export const isMongoId = (id: string | undefined): boolean => !!id && /^[0-9a-f]{24}$/i.test(id);

/** Escapes regex metacharacters so a string can be used safely inside a RegExp or MongoDB `$regex`. */
export function escapeRegExp(value: string) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export interface IQueryFilters {
    find?: Record<string, unknown>;
    sort?: string;
    limit?: number;
    skip?: number;
}

/**
 * Converts filter object to API request params, stringify-ing `find` and conditionally including other fields.
 * Generic utility used by any query file that touches the Amaretti API.
 */
export function toAPIRequestParams(filters: IQueryFilters) {
    return {
        ...(filters.find != null ? { find: JSON.stringify(filters.find) } : {}),
        ...(filters.sort != null ? { sort: filters.sort } : {}),
        ...(filters.limit != null ? { limit: filters.limit } : {}),
        ...(filters.skip != null ? { skip: filters.skip } : {}),
    };
}
