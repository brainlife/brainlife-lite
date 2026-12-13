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
