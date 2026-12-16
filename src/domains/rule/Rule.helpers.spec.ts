import { describe, expect, it } from 'vitest';
import type { IApp } from '@/domains/app/App.model';
import { getRuleMatchFilters } from './Rule.helpers';

const app = { inputs: [{ id: 'anat' }, { id: 'dwi' }] } as IApp;

describe('getRuleMatchFilters', () => {
    it('returns null when the rule has no filters', () => {
        expect(getRuleMatchFilters({}, app)).toBeNull();
        expect(getRuleMatchFilters({ input_subject: { other: 'x' } }, app)).toBeNull();
        expect(getRuleMatchFilters({}, undefined)).toBeNull();
    });

    it('returns the global subject and session filters', () => {
        expect(getRuleMatchFilters({ subject_match: 'sub-1', session_match: 'ses-2' }, null)).toEqual({
            globalSubject: 'sub-1',
            globalSession: 'ses-2',
            perInput: [],
        });
    });

    it('returns per-input filters only for inputs that have one', () => {
        expect(
            getRuleMatchFilters({ input_subject: { anat: 'sub-1' }, input_session: { anat: 'ses-1', ghost: 'x' } }, app)
        ).toEqual({
            globalSubject: undefined,
            globalSession: undefined,
            perInput: [{ inputId: 'anat', subject: 'sub-1', session: 'ses-1' }],
        });
    });

    it('does not return null when only one kind of filter is set', () => {
        expect(getRuleMatchFilters({ input_subject: { anat: 'sub-1' } }, app)).toEqual({
            globalSubject: undefined,
            globalSession: undefined,
            perInput: [{ inputId: 'anat', subject: 'sub-1', session: undefined }],
        });
        expect(getRuleMatchFilters({ input_session: { dwi: 'ses-1' } }, app)).toEqual({
            globalSubject: undefined,
            globalSession: undefined,
            perInput: [{ inputId: 'dwi', subject: undefined, session: 'ses-1' }],
        });
        expect(getRuleMatchFilters({ subject_match: 'sub-1' }, null)).toEqual({
            globalSubject: 'sub-1',
            globalSession: undefined,
            perInput: [],
        });
        expect(getRuleMatchFilters({ session_match: 'ses-1' }, null)).toEqual({
            globalSubject: undefined,
            globalSession: 'ses-1',
            perInput: [],
        });
    });
});
