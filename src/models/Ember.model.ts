export interface IEmberVersion {
    version: string;
    name: string;
    asset_count: number;
    size: number;
    status: string;
    created: string;
    modified: string;
}

export interface IEmberDataset {
    identifier: string;
    created: string;
    modified: string;
    contact_person: string;
    embargo_status: string;
    star_count: number;
    is_starred: boolean;
    most_recent_published_version: IEmberVersion | null;
    draft_version: IEmberVersion;
}

export interface IEmberResponse {
    count: number;
    next: string | null;
    previous: string | null;
    results: IEmberDataset[];
}
