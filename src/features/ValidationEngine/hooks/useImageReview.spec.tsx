import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import api from '@/app/axios.config';
import { useImageReview } from './useImageReview';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));

let payload: { sub: string; scopes: { warehouse: string[] } } = { sub: 'u', scopes: { warehouse: [] } };
vi.mock('@/app/AuthContext', () => ({ useAuth: () => ({ auth: { payload } }) }));

const get = vi.mocked(api.get);
const image = (id: string, label: string, dice: number, subject = 's1') => ({
    id,
    label,
    subject,
    stain: 'st',
    target: 't',
    metrics: { raw: { dice } },
});

function setup(referenceAllowed = true, group: 'raw' | 'target_informed_neighbor_corrected' = 'raw') {
    get.mockImplementation(async (url: string) => {
        if (url.endsWith('/images')) {
            return {
                data: {
                    batchId: 'b1',
                    team: 'Alpha',
                    referenceAllowed,
                    images: [image('i2', 'B', 0.2, 's2'), image('i1', 'A', 0.9), image('i3', 'C', 0.5)],
                },
            };
        }
        return { data: new Blob(['x']) };
    });
    const wrapper = ({ children }: PropsWithChildren) => (
        <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
    );
    return renderHook(() => useImageReview('b1', undefined, group), {
        wrapper,
    });
}

beforeEach(() => {
    vi.clearAllMocks();
    payload = { sub: 'u', scopes: { warehouse: [] } };
});

describe('useImageReview', () => {
    it('sorts images by label and selects the first one by default', async () => {
        const { result } = setup();
        await waitFor(() => expect(result.current.images).toHaveLength(3));
        expect(result.current.images.map((item) => item.id)).toEqual(['i1', 'i2', 'i3']);
        expect(result.current.selected?.id).toBe('i1');
    });

    it('sorts by lowest dice for the chosen group and filters by subject', async () => {
        const { result } = setup();
        await waitFor(() => expect(result.current.images).toHaveLength(3));
        act(() => result.current.setSort('dice'));
        expect(result.current.images.map((item) => item.id)).toEqual(['i2', 'i3', 'i1']);
        act(() => result.current.setSubject('s2'));
        expect(result.current.images.map((item) => item.id)).toEqual(['i2']);
        act(() => result.current.setImageId('missing'));
        expect(result.current.selected?.id).toBe('i2');
    });

    it('falls back to the prediction overlay when the reference is not allowed', async () => {
        const { result } = setup(false);
        await waitFor(() => expect(result.current.images).toHaveLength(3));
        act(() => result.current.setOverlay('reference'));
        expect(result.current.overlay).toBe('prediction');
        expect(result.current.referenceAllowed).toBe(false);
    });

    it('keys the manifest request by the user and their admin scope', async () => {
        const wrapper = ({ children }: PropsWithChildren) => (
            <QueryClientProvider client={client}>{children}</QueryClientProvider>
        );
        const client = new QueryClient();
        payload = { sub: 'u', scopes: { warehouse: ['admin'] } };
        get.mockResolvedValue({ data: { batchId: 'b1', team: 'A', referenceAllowed: false, images: [] } });
        renderHook(() => useImageReview('b1'), { wrapper });
        await waitFor(() => expect(client.getQueryData(['validation-image-review', 'u:admin', 'b1'])).toBeTruthy());
    });

    it('keeps the requested overlay when the reference is allowed', async () => {
        const { result } = setup(true);
        await waitFor(() => expect(result.current.images).toHaveLength(3));
        act(() => result.current.setOverlay('errors'));
        expect(result.current.overlay).toBe('errors');
        await waitFor(() => expect(result.current.volumes.data).toHaveLength(3));
    });
});
