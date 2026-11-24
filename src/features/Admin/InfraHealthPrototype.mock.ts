// PROTOTYPE: mock data for the infrastructure dashboard. Throwaway, do not merge to main.
export type HealthStatus = 'ok' | 'warning' | 'error' | 'unknown';

export interface MockMount {
    name: string;
    machine: string;
    status: HealthStatus;
    size_tb: number | null;
    message: string;
}
export interface MockCluster {
    name: string;
    status: HealthStatus;
    nodes: Record<string, number>;
    running: number;
    pending: number;
    failed24h: number;
    message: string;
}
export interface MockContainer {
    name: string;
    state: string;
    healthy: boolean;
}
export interface MockVm {
    name: string;
    status: HealthStatus;
    state: string;
    disks: { path: string; used_pct: number | null }[];
    containers: MockContainer[];
}
export interface MockCredit {
    name: string;
    balance: number;
    unit: string;
    burn_per_day: number;
    status: HealthStatus;
}

export const STALE_AFTER_MINUTES = 15;
export const LOW_DISK_PCT = 10;

export const MOCK_PROBE_AGE_MIN = { storage: 2, compute: 4, hosts: 22, docker: 1, budget: 360 };

export const MOUNTS: MockMount[] = [
    { name: 'Osiris', machine: 'Stager', status: 'warning', size_tb: 480, message: 'low_disk: 7% free' },
    { name: 'S3fs', machine: 'AWS Batch runner', status: 'ok', size_tb: null, message: '' },
    { name: 'AWS S3 buckets', machine: 'AWS', status: 'ok', size_tb: 212, message: '' },
    { name: 'Scratch', machine: 'Stager', status: 'ok', size_tb: 60, message: '' },
    { name: 'Scratch', machine: 'slurm147', status: 'ok', size_tb: 40, message: '' },
    {
        name: 'Scratch',
        machine: 'slurm24',
        status: 'error',
        size_tb: null,
        message: 'ls: cannot access /mnt/scratch: Stale file handle',
    },
    { name: 'Scratch', machine: 'quartz', status: 'unknown', size_tb: null, message: '' },
];

export const MOUNT_STATE_LABEL: Record<HealthStatus, string> = {
    ok: 'online',
    warning: 'degraded',
    error: 'offline',
    unknown: 'unknown',
};

export const CLUSTERS: MockCluster[] = [
    {
        name: 'slurm24',
        status: 'error',
        nodes: { idle: 3, alloc: 5, down: 1 },
        running: 42,
        pending: 9,
        failed24h: 6,
        message: 'Node n07 is down',
    },
    {
        name: 'Quartz',
        status: 'ok',
        nodes: { idle: 40, alloc: 88, down: 0 },
        running: 310,
        pending: 0,
        failed24h: 1,
        message: '',
    },
];

const ctr = (names: string[], bad: Record<string, string> = {}): MockContainer[] =>
    names.map((name) => ({ name, state: bad[name] ?? 'running', healthy: !bad[name] }));

export const JETSTREAM_VMS: MockVm[] = [
    {
        name: 'prod-api-1',
        status: 'error',
        state: 'ACTIVE',
        disks: [
            { path: '/', used_pct: 78 },
            { path: '/var/lib/docker', used_pct: 91 },
        ],
        containers: ctr(
            [
                'amaretti_api_1',
                'amaretti_task_1',
                'warehouse_api_1',
                'warehouse_rule-next_1',
                'auth_api_1',
                'redis_redis_1',
            ],
            { 'warehouse_rule-next_1': 'exited (1)' }
        ),
    },
    {
        name: 'prod-api-2',
        status: 'ok',
        state: 'ACTIVE',
        disks: [
            { path: '/', used_pct: 44 },
            { path: '/var/lib/docker', used_pct: 52 },
        ],
        containers: ctr(['ezbids_api_1', 'ezbids_handler_1', 'brainlife_assistant_api', 'warehouse_download-api_1']),
    },
    { name: 'prod-nginx-1', status: 'ok', state: 'ACTIVE', disks: [{ path: '/', used_pct: 31 }], containers: [] },
    { name: 'prod-xfer', status: 'unknown', state: 'SHUTOFF', disks: [{ path: '/', used_pct: null }], containers: [] },
];

export const CREDITS: MockCredit[] = [
    { name: 'AWS credits', balance: 8420, unit: 'USD', burn_per_day: 61, status: 'ok' },
    { name: 'Jetstream credits', balance: 52000, unit: 'SUs', burn_per_day: 1900, status: 'warning' },
];

export const STATUS_COLOR: Record<HealthStatus, 'success' | 'warning' | 'error' | 'default'> = {
    ok: 'success',
    warning: 'warning',
    error: 'error',
    unknown: 'default',
};

const RANK: HealthStatus[] = ['ok', 'unknown', 'warning', 'error'];
export const worstStatus = (statuses: HealthStatus[]): HealthStatus =>
    statuses.reduce<HealthStatus>((worst, s) => (RANK.indexOf(s) > RANK.indexOf(worst) ? s : worst), 'ok');

export const formatAge = (minutes: number) => (minutes < 60 ? `${minutes}m ago` : `${Math.floor(minutes / 60)}h ago`);
