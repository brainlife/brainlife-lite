import api from '@/app/axios.config';
import { describe, expect, it, vi } from 'vitest';
import {
    canUseValidationEngine,
    engineApi,
    filenameIssue,
    formatSummary,
    formatMetric,
    matchingGroundTruth,
    parseFilename,
} from './validationEngine';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn(), put: vi.fn() } }));

describe('CONNECTS submission matching', () => {
    it('restricts access to admins and engine teams', () => {
        expect(canUseValidationEngine(['admin'])).toBe(true);
        expect(canUseValidationEngine(['engine-teams'])).toBe(true);
        expect(canUseValidationEngine(['user'])).toBe(false);
        expect(canUseValidationEngine(undefined)).toBe(false);
    });
    it('parses filename identity without interpreting method as ground truth identity', () => {
        expect(
            parseFilename('folder/sub-MR271_stain-PV_seg-White+Gray+Transition_method-AxonSynth_desc-pred_SPIM.nii.gz')
        ).toEqual({
            subject: 'MR271',
            stain: 'PV',
            crop: 'White+Gray+Transition',
            method: 'AxonSynth',
            modality: 'SPIM',
        });
        expect(parseFilename('prediction.nii.gz').modality).toBeUndefined();
    });
    it('keeps ambiguous matches available and separates stains, regions, subjects and datatypes', () => {
        const base = {
            id: '1',
            filename: 'ground-truth',
            subject: 'MR271',
            datatype: 'mask',
            stain: 'PV',
            crop: 'WM1',
            modality: 'SPIM',
        };
        const records = [
            base,
            { ...base, id: '2', crop: 'WM2' },
            { ...base, id: '3', stain: 'NEFH' },
            { ...base, id: '4', subject: 'MR272' },
            { ...base, id: '5', datatype: 'parc' },
        ];
        expect(matchingGroundTruth(records, ['mask'], 'MR271', { stain: 'PV' }).map((gt) => gt.id)).toEqual(['1', '2']);
        expect(
            matchingGroundTruth(records, ['mask'], 'MR271', { stain: 'PV', crop: 'WM1', method: 'NewMethod' }).map(
                (gt) => gt.id
            )
        ).toEqual(['1']);
        expect(matchingGroundTruth(records, ['mask'], 'MR271', { modality: 'Other' })).toEqual([]);
    });
    it('preserves zero scores and distinguishes missing metrics', () => {
        expect(formatMetric(0)).toBe('0.0000');
        expect(formatMetric(0.92345)).toBe('0.9234');
        for (const value of [undefined, null, NaN, Infinity, '0.8']) expect(formatMetric(value)).toBe('—');
    });
});

describe('anonymous batch filenames and scores', () => {
    it('requires an unambiguous prediction name for uploaded images', () => {
        const name = 'sub-01_stain-PV_seg-White+Gray_desc-pred_SPIM.nii.gz';
        expect(filenameIssue(name)).toBeUndefined();
        expect(filenameIssue(`submission/sub-01/${name}`)).toBeUndefined();
        expect(filenameIssue(`submission/sub-02/${name}`)).toBeTruthy();
        expect(filenameIssue(`../sub-01/${name}`)).toBeTruthy();
        expect(filenameIssue(name.replace('.nii.gz', '.tiff'))).toBeTruthy();
        expect(filenameIssue(name.replace('.nii.gz', '.nii'))).toBeTruthy();
        expect(filenameIssue(name.replace('sub-01', 'sub-MR271'))).toBeTruthy();
        for (const bad of [
            'prediction.nii.gz',
            name.replace('desc-pred', 'desc-gt'),
            name.replace('_stain-PV', '_stain-PV_stain-NEFH'),
            name.replace('White+Gray', 'White++Gray'),
        ])
            expect(filenameIssue(bad)).toBeTruthy();
    });
    it('rejects backslashes and control characters in folder or file names', () => {
        const name = 'sub-01_stain-PV_seg-White+Gray_desc-pred_SPIM.nii.gz';
        for (const bad of ['a\\b', 'a\u0000b', 'a\u001fb', 'a\nb', 'a\tb'])
            expect(filenameIssue(`${bad}/sub-01/${name}`)).toBeTruthy();
        expect(filenameIssue(`a b /sub-01/${name}`)).toBeUndefined();
        expect(filenameIssue(`a\u0020b/sub-01/${name}`)).toBeUndefined();
        expect(filenameIssue(`a\u007fb/sub-01/${name}`)).toBeUndefined();
    });
    it('preserves zero mean and deviation and distinguishes empty metrics', () => {
        expect(formatSummary({ mean: 0, std: 0, n: 2 })).toBe('0.0000 ± 0.0000');
        expect(formatSummary({ mean: null, std: null, n: 0 })).toBe('—');
        expect(formatSummary()).toBe('—');
    });
});

describe('engine team role', () => {
    it("reads and sets one user's engine team role through the auth service", async () => {
        vi.mocked(api.get).mockResolvedValue({ data: { enabled: true } });
        await expect(engineApi.teamRole('42')).resolves.toEqual({ enabled: true });
        expect(api.get).toHaveBeenCalledWith(expect.stringMatching(/engine-teams\/42$/));
        await engineApi.setTeamRole('42', false);
        expect(api.put).toHaveBeenCalledWith(expect.stringMatching(/engine-teams\/42$/), { enabled: false });
    });
});
