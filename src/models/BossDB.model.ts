export interface IBossDBLocation {
    protocol: string;
    server: string;
    uri: string;
    xs: number[];
    ys: number[];
    zs: number[];
    res: number;
}

export interface IBossDBPublication {
    authors: string[];
    citationName: string;
    name: string;
    url: string;
    DOI: string;
}

export interface IBossDBLink {
    name: string;
    url: string;
}

export interface IBossDBNeuroglancer {
    Name: string;
    URI: string;
}

export interface IBossDBChannel {
    name: string;
    type?: string;
    datatype?: string;
}

export interface IBossDBExperiment {
    id: string;
    name: string;
    bossdb_uri: string;
}

export interface IBossDBCollection {
    name: string;
    id: string;
    doi: string;
    public: boolean;
    date: string;
    hero: string;
    media: string;
    locations: IBossDBLocation[];
    species: string[];
    brainloc: string;
    blurb: string;
    publications: IBossDBPublication[];
    links: IBossDBLink[];
    description: string[];
    tags: string[];
    neuroglancer: IBossDBNeuroglancer;
    segmentation: string[];
    connectomes: string[];
    dataTypes: string[];
    experiments: IBossDBExperiment[];
    status: string;
    collections: string[];
}

export interface IBossDBResponse {
    [collectionId: string]: IBossDBCollection;
}
