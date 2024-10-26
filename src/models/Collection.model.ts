export interface IParticipantInfo {
    [key: string]: {
        Description?: string;
        Units?: string;
        Levels?: {
            [key: string]: string;
        };
    };
}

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
    commit_id?: string;
    participants_info: IParticipantInfo;
    version?: string; // this may not exist
    __v?: number;
    README?: string;
    create_date?: string;
    removed?: boolean;
    import_count?: number;
    participants?: {
        [key: string]: string;
    }[];
}
