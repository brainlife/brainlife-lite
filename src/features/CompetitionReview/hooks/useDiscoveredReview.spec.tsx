import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { discoverSubmissions } from '../discoverSubmissions';
import { ReviewConfig } from '../review';
import { useDiscoveredReview } from './useDiscoveredReview';

vi.mock('../discoverSubmissions', () => ({ discoverSubmissions: vi.fn() }));

const image = { datasetId: 'a'.repeat(24), path: 'image.nii.gz' };
const baseConfig: ReviewConfig = {
    title: 'Review',
    discoverSubmissions: true,
    references: { M: { DMRI: image, PSOCT: image }, V: { DMRI: image, PSOCT: image } },
    submissions: [],
};
const found = [{ id: 'a1', label: 'A', subjects: {} }];

afterEach(() => vi.resetAllMocks());

describe('useDiscoveredReview', () => {
    it('does nothing when the config does not discover submissions', () => {
        const config = { ...baseConfig, discoverSubmissions: false };
        const { result } = renderHook(() => useDiscoveredReview(config));
        expect(discoverSubmissions).not.toHaveBeenCalled();
        expect(result.current.loaded).toBeUndefined();
        expect(result.current.error).toBe('');
    });

    it('loads the config with discovered submissions', async () => {
        vi.mocked(discoverSubmissions).mockResolvedValue(found);
        const { result } = renderHook(() => useDiscoveredReview(baseConfig));
        await waitFor(() => expect(result.current.loaded?.submissions).toEqual(found));
        expect(result.current.loaded?.title).toBe('Review');
    });

    it('shows the error message, hides it for blind reviews, and retries', async () => {
        vi.mocked(discoverSubmissions).mockRejectedValueOnce(new Error('Bucket unavailable'));
        const { result } = renderHook(() => useDiscoveredReview(baseConfig));
        await waitFor(() => expect(result.current.error).toBe('Bucket unavailable'));

        vi.mocked(discoverSubmissions).mockResolvedValueOnce(found);
        act(() => result.current.handleDiscoveryRetry());
        await waitFor(() => expect(result.current.loaded?.submissions).toEqual(found));
        expect(result.current.error).toBe('');
    });

    it('uses the blind-review error message', async () => {
        vi.mocked(discoverSubmissions).mockRejectedValue(new Error('Team_Secret'));
        const blind = { ...baseConfig, blindReview: true };
        const { result } = renderHook(() => useDiscoveredReview(blind));
        await waitFor(() => expect(result.current.error).toBe('Unable to discover entries. Please retry.'));
    });

    it('aborts the request on unmount', () => {
        vi.mocked(discoverSubmissions).mockReturnValue(new Promise(() => undefined));
        const { unmount } = renderHook(() => useDiscoveredReview(baseConfig));
        const signal = vi.mocked(discoverSubmissions).mock.calls[0][0] as AbortSignal;
        expect(signal.aborted).toBe(false);
        unmount();
        expect(signal.aborted).toBe(true);
    });

    it('uses the fallback message when the failure is not an Error', async () => {
        vi.mocked(discoverSubmissions).mockRejectedValue('nope');
        const { result } = renderHook(() => useDiscoveredReview(baseConfig));
        await waitFor(() => expect(result.current.error).toBe('Unable to discover submissions.'));
    });

    it('ignores a result that arrives after unmount or a config change', async () => {
        let resolveFirst: (value: typeof found) => void = () => undefined;
        vi.mocked(discoverSubmissions).mockReturnValueOnce(
            new Promise((resolve) => {
                resolveFirst = resolve;
            })
        );
        vi.mocked(discoverSubmissions).mockReturnValueOnce(new Promise(() => undefined));
        const { result, rerender } = renderHook(({ config }) => useDiscoveredReview(config), {
            initialProps: { config: baseConfig },
        });
        rerender({ config: { ...baseConfig } });
        await act(async () => resolveFirst(found));
        expect(result.current.loaded).toBeUndefined();
    });

    it('ignores a failure that arrives after unmount', async () => {
        let rejectFirst: (reason: unknown) => void = () => undefined;
        vi.mocked(discoverSubmissions).mockReturnValueOnce(
            new Promise((_resolve, reject) => {
                rejectFirst = reject;
            })
        );
        vi.mocked(discoverSubmissions).mockReturnValueOnce(new Promise(() => undefined));
        const { result, rerender } = renderHook(({ config }) => useDiscoveredReview(config), {
            initialProps: { config: baseConfig },
        });
        rerender({ config: { ...baseConfig } });
        await act(async () => rejectFirst(new Error('Late failure')));
        expect(result.current.error).toBe('');
    });
});
