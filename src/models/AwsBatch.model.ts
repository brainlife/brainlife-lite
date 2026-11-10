export interface IAwsBatchJob {
    status: string;
    statusReason?: string;
    exitCode?: number;
    exitReason?: string;
    vcpus?: number;
    memory?: number;
    createdAt?: number;
    startedAt?: number;
    stoppedAt?: number;
}
