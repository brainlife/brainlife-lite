export interface IResource {
    _id: string;
    active?: boolean;
    name: string;
    avatar: string;
    config?: {
        desc?: string;
        hostname?: string;
        enc_ssh_priovate?: boolean;
        maxtask?: number;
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
        recent_job_counts?: [];
    };
    status?: string;
    status_msg?: string;
    status_update?: string;
    update_date?: string;
    user_id?: string;
    __v?: number;
    _canedit?: boolean;
    citation?: string;
}
