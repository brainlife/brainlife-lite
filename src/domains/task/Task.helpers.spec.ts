import { describe, expect, it } from 'vitest';
import { canRequestAwsTaskData, getTaskDependencyFailure, isPrimaryService, isStagingTask } from './Task.helpers';
import { PRIMARY_SERVICES_ONLY_QUERY_FILTER } from './taskQueries';
import { ETaskStatus } from './Task.model';
import { ITask } from '@/domains/instance/Instance.model';

const awsTask: ITask = {
    _id: 'task',
    aws_job_id: 'job',
    resource_id: '6abbd55b9e0edb22d7ff7a37',
    status: ETaskStatus.FAILED,
};

describe('AWS task availability', () => {
    it.each([undefined, '', 'undefined', 'null', 'deleted-resource'])(
        'rejects missing or invalid resource %s',
        (resource_id) => {
            expect(canRequestAwsTaskData({ ...awsTask, resource_id })).toBe(false);
        }
    );
    it.each(['removed', 'failed'] as const)('recognizes a known dependency failure: %s', (reason) => {
        const task = { ...awsTask, status_msg: `Dependency ${reason}.` };
        expect(getTaskDependencyFailure(task)).toBe(reason);
        expect(canRequestAwsTaskData(task)).toBe(false);
    });
    it('allows an assigned AWS run after a dependency issue is resolved', () => {
        expect(canRequestAwsTaskData({ ...awsTask, status: ETaskStatus.RUNNING })).toBe(true);
        expect(canRequestAwsTaskData({ ...awsTask, status_msg: 'Application exited with code 139' })).toBe(true);
    });
    it('does not infer a scheduler failure from arbitrary log messages or a successful task', () => {
        expect(
            getTaskDependencyFailure({ ...awsTask, status_msg: 'Application dependency failed to load.' })
        ).toBeUndefined();
        expect(
            getTaskDependencyFailure({ ...awsTask, status: ETaskStatus.FINISHED, status_msg: 'Dependency removed.' })
        ).toBeUndefined();
    });
    it('requires both a task and an AWS job before requesting job data', () => {
        expect(canRequestAwsTaskData({ ...awsTask, _id: undefined })).toBe(false);
        expect(canRequestAwsTaskData({ ...awsTask, aws_job_id: undefined })).toBe(false);
    });
});

describe('reference staging classification', () => {
    it('shows reference tasks as staging data and excludes them from app summaries', () => {
        const service = 'brainlife/app-stage-reference';
        expect(isStagingTask({ service })).toBe(true);
        expect(isPrimaryService(service)).toBe(false);
        expect(PRIMARY_SERVICES_ONLY_QUERY_FILTER.$nin).toContain(service);
    });
    it('keeps inspection apps classified as apps', () => {
        const service = 'brainlife/app-nwb-reference-inspect';
        expect(isStagingTask({ service })).toBe(false);
        expect(isPrimaryService(service)).toBe(true);
    });
});
