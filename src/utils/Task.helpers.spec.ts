import { describe, expect, it } from 'vitest';
import { isPrimaryService, isStagingTask } from './Task.helpers';
import { PRIMARY_SERVICES_ONLY_QUERY_FILTER } from '@/hooks/taskQueries';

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
