import { afterEach, describe, expect, it, vi } from 'vitest';
import { discoverSubmissions, submissionsFromKeys } from './discoverSubmissions';

const key = (team: string, subject = 'M', direction = 'PSOCT_to_DMRI') =>
    `competition/${team}/Subject_${subject}/${direction}.nii.gz`;
const page = (keys: string[], more = false, token = '') =>
    `<ListBucketResult xmlns="http://s3.amazonaws.com/doc/2006-03-01/"><IsTruncated>${more}</IsTruncated>${keys.map((key) => `<Contents><Key>${encodeURIComponent(key)}</Key></Contents>`).join('')}<NextContinuationToken>${token}</NextContinuationToken></ListBucketResult>`;
afterEach(() => {
    vi.unstubAllGlobals();
});

describe('competition discovery', () => {
    it('groups actual images, sorts methods numerically, and ignores unrelated and duplicate files', () => {
        const submissions = submissionsFromKeys([
            key('Team_B_method_10'),
            key('Team_B_method_2'),
            key('Team_B_method_2', 'V', 'DMRI_to_PSOCT'),
            key('Team_NotATeam_method_1'),
            key('Team_B_method_2'),
            key('Team_B_method_2').replace('.nii.gz', '.nii(1).gz'),
            'competition/Data/Subject_M/DMRI.nii.gz',
            'elsewhere/Team_A_method_1/Subject_M/PSOCT_to_DMRI.nii.gz',
        ]);
        expect(submissions.map((s) => s.id)).toEqual(['Team_B_method_2', 'Team_B_method_10', 'Team_NotATeam_method_1']);
        expect(submissions[0].subjects.V?.DMRI_to_PSOCT?.url).toBe(
            `https://brainlife.s3.us-east-2.amazonaws.com/${key('Team_B_method_2', 'V', 'DMRI_to_PSOCT')}`
        );
        expect(submissions[0].subjects.M?.DMRI_to_PSOCT).toBeUndefined();
    });
    it('reads every page and passes the opaque continuation token and abort signal', async () => {
        const fetcher = vi
            .fn()
            .mockResolvedValueOnce(new Response(page([key('Team_A_method_1')], true, 'next+/=')))
            .mockResolvedValueOnce(new Response(page([key('Team_B_method_1')])));
        vi.stubGlobal('fetch', fetcher);
        const signal = new AbortController().signal;
        expect(await discoverSubmissions(signal)).toHaveLength(2);
        expect(fetcher.mock.calls[1][0].searchParams.get('continuation-token')).toBe('next+/=');
        expect(fetcher.mock.calls[0][1]).toMatchObject({ signal, credentials: 'omit', cache: 'no-store' });
    });
    it('returns no submissions for an empty bucket', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(page([]))));
        expect(await discoverSubmissions(new AbortController().signal)).toEqual([]);
    });
    it.each([new Response('Denied', { status: 403 }), new Response('<invalid/>'), new Response(page([], true))])(
        'rejects failed or incomplete listings',
        async (response) => {
            vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
            await expect(discoverSubmissions(new AbortController().signal)).rejects.toThrow();
        }
    );
});
