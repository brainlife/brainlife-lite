export interface IResource {
    _id: string;
    organization?: string;
    active?: boolean;
    name: string;
    avatar: string;
    config?: {
        desc?: string;
        hostname?: string;
        enc_ssh_priovate?: boolean;
        maxtask?: string;
        services: {
            name?: string;
            score?: number;
        }[];
        ssh_public?: string;
        username?: string;
        workdir?: string;
    };
    create_date?: string;
    envs?: { [key: string]: string | number | boolean };
    gids?: number[];
    lastok_date?: string;
    stats?: {
        recent_job_counts?: [number, number][];
        total?: {
            failed?: number;
            finished?: number;
            running?: number;
        };
    };
    status?: 'failed' | 'ok';
    status_msg?: string;
    status_update?: string;
    update_date?: string;
    user_id?: string;
    admins?: string[];
    __v?: number;
    _canedit?: boolean;
    citation?: string;
    score?: number;
    owner?: string;
    detail?: {
        fullness?: number;
        maxtask?: string;
        msg?: string;
        running?: number;
    };
}
