import { describe, expect, it } from 'vitest';
import { IApp } from '@/domains/app/App.model';
import {
    buildRuleConfigFromAppAndTaskConfig,
    getRuleMatchFilters,
    removeUndefinedOrNullProperties,
} from './Rule.helpers';

const app: IApp = {
    _id: 'app',
    name: 'Analysis',
    desc: '',
    inputs: [],
    outputs: [],
    config: {
        count: { type: 'number', default: 10 },
        enabled: { type: 'boolean', default: true },
        label: { type: 'string', default: 'default label' },
        input: { type: 'input', default: 'input.nii' },
        optional: { type: 'string' },
        nullable: { type: 'string', default: null },
    },
};

describe('buildRuleConfigFromAppAndTaskConfig', () => {
    it('preserves explicit zero, false, and empty-string overrides', () => {
        expect(buildRuleConfigFromAppAndTaskConfig(app, { count: 0, enabled: false, label: '' })).toEqual({
            count: 0,
            enabled: false,
            label: '',
        });
    });

    it('uses scalar defaults for missing or null values without inventing optional settings', () => {
        expect(buildRuleConfigFromAppAndTaskConfig(app, { count: null, enabled: undefined })).toEqual({
            count: 10,
            enabled: true,
            label: 'default label',
        });
    });

    it('excludes inputs, undeclared settings, and structured values from the flat rule config', () => {
        expect(
            buildRuleConfigFromAppAndTaskConfig(app, {
                count: [1, 2],
                enabled: { value: true },
                label: 'valid label',
                input: 'task/input.nii',
                undeclared: 'task metadata',
                _inputs: [],
            })
        ).toEqual({ label: 'valid label' });
    });

    it('returns an empty config when task or app configuration is absent', () => {
        expect(buildRuleConfigFromAppAndTaskConfig(app, undefined)).toEqual({});
        expect(buildRuleConfigFromAppAndTaskConfig({ ...app, config: undefined }, {})).toEqual({});
    });
});

describe('removeUndefinedOrNullProperties', () => {
    it('removes properties that are null or undefined', () => {
        const input = { a: null, b: undefined, c: 'kept' };

        expect(removeUndefinedOrNullProperties(input)).toEqual({ c: 'kept' });
        expect(Object.keys(input)).toEqual(['c']);
    });

    it('keeps other falsy values', () => {
        expect(removeUndefinedOrNullProperties({ empty: '', zero: 0, no: false })).toEqual({
            empty: '',
            zero: 0,
            no: false,
        });
    });

    it('returns undefined when given undefined', () => {
        expect(removeUndefinedOrNullProperties(undefined)).toBeUndefined();
    });
});

const matchFilterApp = { inputs: [{ id: 'anat' }, { id: 'dwi' }] } as IApp;

describe('getRuleMatchFilters', () => {
    it('returns null when the rule has no filters', () => {
        expect(getRuleMatchFilters({}, matchFilterApp)).toBeNull();
        expect(getRuleMatchFilters({ input_subject: { other: 'x' } }, matchFilterApp)).toBeNull();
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
            getRuleMatchFilters(
                { input_subject: { anat: 'sub-1' }, input_session: { anat: 'ses-1', ghost: 'x' } },
                matchFilterApp
            )
        ).toEqual({
            globalSubject: undefined,
            globalSession: undefined,
            perInput: [{ inputId: 'anat', subject: 'sub-1', session: 'ses-1' }],
        });
    });

    it('does not return null when only one kind of filter is set', () => {
        expect(getRuleMatchFilters({ input_subject: { anat: 'sub-1' } }, matchFilterApp)).toEqual({
            globalSubject: undefined,
            globalSession: undefined,
            perInput: [{ inputId: 'anat', subject: 'sub-1', session: undefined }],
        });
        expect(getRuleMatchFilters({ input_session: { dwi: 'ses-1' } }, matchFilterApp)).toEqual({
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
