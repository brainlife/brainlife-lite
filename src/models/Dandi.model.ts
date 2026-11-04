export interface IDandiVersion {
    version: string;
    name: string;
    asset_count: number;
    size: number;
    status: string;
    created: string;
    modified: string;
    keywords?: string[];
    manifestLocation?: string[];
    active_uploads?: number;
    release_notes?: string;
}

export interface IDandiNamedType {
    name: string;
    schemaKey: string;
    identifier?: string;
}

export interface IDandiAccessRequirements {
    status: string;
    schemaKey: string;
    embargoedUntil?: string;
    contactPoint?: {
        email?: string;
        schemaKey?: string;
    };
}

export interface IDandiAffiliation {
    name: string;
    schemaKey: string;
    identifier?: string;
}

export interface IDandiContributor {
    name: string;
    schemaKey: string;
    roleName?: string[];
    email?: string;
    awardNumber?: string;
    identifier?: string;
    url?: string;
    includeInCitation?: boolean;
    affiliation?: IDandiAffiliation[];
}

export interface IDandiRelatedResource {
    name?: string;
    url?: string;
    relation?: string;
    identifier?: string;
    resourceType?: string;
    schemaKey?: string;
}

export interface IDandiAssetsSummary {
    schemaKey: string;
    numberOfBytes: number;
    numberOfFiles: number;
    numberOfSamples?: number;
    numberOfSubjects?: number;
    numberOfCells?: number;
    dataStandard?: IDandiNamedType[];
    species?: IDandiNamedType[];
    approach?: IDandiNamedType[];
    variableMeasured?: string[];
    measurementTechnique?: IDandiNamedType[];
}

export interface IDandiVersionDetails {
    id: string;
    url?: string;
    name?: string;
    about?: IDandiNamedType[];
    access?: IDandiAccessRequirements[];
    license?: string[];
    version?: string;
    '@context'?: string;
    citation?: string;
    schemaKey?: string;
    identifier?: string;
    repository?: string;
    contributor?: IDandiContributor[];
    dateCreated?: string;
    description?: string;
    assetsSummary?: IDandiAssetsSummary;
    schemaVersion?: string;
    ethicsApproval?: IDandiRelatedResource[];
    wasGeneratedBy?: IDandiRelatedResource[];
    relatedResource?: IDandiRelatedResource[];
    manifestLocation?: string[];
    doi?: string;
    keywords?: string[];
    datePublished?: string;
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

export interface IDandiAsset {
    asset_id: string;
    path: string;
    size?: number;
}

export interface IDandiAssetsPageParams {
    page: number;
    pageSize: number;
    glob?: string;
}

export interface IDandiAssetsPage {
    assets: IDandiAsset[];
    count: number | null;
    next: string | null;
}

export interface IDandiAssetsResponse {
    count: number | null;
    next: string | null;
    previous?: string | null;
    results: {
        asset_id?: string;
        identifier?: string;
        path?: string;
        size?: number;
    }[];
}
