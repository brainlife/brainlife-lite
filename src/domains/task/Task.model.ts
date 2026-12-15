export enum ETaskStatus {
    FAILED = 'failed',
    FINISHED = 'finished',
    REMOVED = 'removed',
    REQUESTED = 'requested',
    RUNNING = 'running',
    STOP_REQUESTED = 'stop_requested',
    REMOVE_REQUESTED = 'remove_requested',
    STOPPED = 'stopped',
    // the statuses above are the important ones
    OK = 'ok',
    RUNNING_SYNC = 'running_sync',
    WAITING = 'waiting',
    EMPTY = 'empty',
    UNKNOWN = 'unknown', // created and only used in the client
    AMBIGUOUS = 'ambiguous', // created and only used in the client
}
