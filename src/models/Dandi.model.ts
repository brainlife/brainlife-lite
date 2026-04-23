export interface IDandiVersion {
    version: string;
    name: string;
    asset_count: number;
    size: number;
    status: string;
    created: string;
    modified: string;
    manifestLocation?: string[];
}

export interface IDandiVersionDetails {
    id: string;
    doi: string;
    url: string;
    name: string;
    version: string;
    citation: string;
    about?: Record<string, unknown>[];
    access?: Record<string, unknown>[];
    license?: string[];
    keywords?: string[];
    manifestLocation?: string[];
}

export interface IDandiset {
    identifier: string;
    created: string;
    modified: string;
    contact_person: string;
    embargo_status: string;
    star_count: number;
    is_starred: boolean;
    most_recent_published_version: IDandiVersion;
    draft_version: IDandiVersion;
}

export interface IDandiResponse {
    count: number;
    next: string | null;
    previous: string | null;
    results: IDandiset[];
}

export interface IDandiVersionListResponse {
    count: number;
    next: string | null;
    previous: string | null;
    results: IDandiVersion[];
}
