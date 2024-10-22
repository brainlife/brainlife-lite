export interface ICollection {
    _id: string;
    dataset_description?: {
        Acknowledgements?: string[];
        Authors?: string[];
        BIDSVersion?: string;
        DatasetDOI?: string;
        Funding?: string[];
        License?: string;
        Name?: string;
    };
    path: string;
    stats?: {
        subjects?: number;
        sessions?: number;
        datatypes?: {
            [key: string]: number;
        };
    };
    version: string;
}
