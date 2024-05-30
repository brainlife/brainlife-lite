export interface IDatatypeDetail {
    _id: string;
    type: {
        _id: string;
        name: string;
        desc: string;
    };
    count: number;
    size: number;
    subject_count: number;
}

export interface IInstance {
    requested: number;
    running: number;
    failed: number;
    finished: number;
    stopped: number;
}

export interface IProject {
    _id: string;
    __v?: number;
    xnat?: { enabled: boolean; scans: any[] };
    user_id: string;
    update_date?: string;
    removed?: boolean;
    relatedPapers?: any[];
    publishParticipantsInfo?: boolean;
    noPublicResource?: boolean;
    listed?: boolean;
    limitResource?: boolean;
    importedDLDatasets?: any[];
    agreements?: any[];
    admins: string[];
    members: string[];
    guests: string[];
    access: string;
    name: string;
    desc: string;
    create_date: string;
    group_id: number;
    avatar?: string;
    stats: {
        instances?: IInstance | null;
        datasets: {
            subject_count?: number;
            count?: number;
            size?: number;
            datatypes_detail?: IDatatypeDetail[];
            datatypes?: string[];
        };
    };
}
