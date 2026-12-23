export type ResourceType = 'ssh' | 'aws_batch';

// New AWS credentials to store. amaretti encrypts them and never sends them back.
interface IAwsCredentials {
    accessKeyId: string;
    secretAccessKey: string;
}

interface IResourceAwsConfig {
    region?: string;
    batch_queue?: string;
    batch_compute_environment?: string;
    job_definition_name?: string;
    default_vcpus?: number;
    default_memory?: number;
    default_timeout?: number;
    log_group?: string;
    s3_bucket?: string;
    job_role_arn?: string;
    execution_role_arn?: string;
    // The API sends `true` when credentials are stored; sending `true` back keeps them, an object replaces them.
    enc_credentials?: true | IAwsCredentials;
}

export interface IResource {
    _id: string;
    organization?: string;
    resource_type?: ResourceType;
    active?: boolean;
    name: string;
    avatar: string;
    aws_config?: IResourceAwsConfig;
    config?: {
        desc?: string;
        hostname?: string;
        io_hostname?: string;
        // The API sends `true` when a private key is stored; a string is a new key to save (never shown).
        enc_ssh_private?: boolean | string;
        enc_keytab?: string;
        auth_method?: string;
        keytab?: string;
        maxtask?: string;
        max_queued_jobs?: number | null;
        validation_batch_queue?: string | null;
        services?: {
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
        services?: Record<
            string,
            {
                running?: number;
                finished?: number;
                failed?: number;
            }
        >;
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
