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
    metrics: { raw: { dice } } as Record<string, { dice: number }>,
});

const defaultImages = () => [image('i2', 'B', 0.2, 's2'), image('i1', 'A', 0.9), image('i3', 'C', 0.5)];

function setup(
    referenceAllowed = true,
    group: 'raw' | 'target_informed_neighbor_corrected' = 'raw',
    images = defaultImages()
) {
    get.mockImplementation(async (url: string) => {
        if (url.endsWith('/images')) {
            return {
                data: {
                    batchId: 'b1',
                    team: 'Alpha',
                    referenceAllowed,
                    images,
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

    it('filters images by stain and by target', async () => {
        const images = [
            { ...image('i1', 'A', 0.1), stain: 'x', target: 'p' },
            { ...image('i2', 'B', 0.2), stain: 'y', target: 'p' },
            { ...image('i3', 'C', 0.3), stain: 'x', target: 'q' },
        ];
        const { result } = setup(true, 'raw', images);
        await waitFor(() => expect(result.current.images).toHaveLength(3));
        act(() => result.current.setStain('x'));
        expect(result.current.images.map((item) => item.id)).toEqual(['i1', 'i3']);
        act(() => result.current.setTarget('q'));
        expect(result.current.images.map((item) => item.id)).toEqual(['i3']);
        act(() => result.current.setStain('all'));
        act(() => result.current.setTarget('p'));
        expect(result.current.images.map((item) => item.id)).toEqual(['i1', 'i2']);
    });

    it('sorts by the dice of the chosen metric group, not the raw dice', async () => {
        const group = 'target_informed_neighbor_corrected';
        const images = [
            { ...image('i1', 'A', 0.1), metrics: { raw: { dice: 0.1 }, [group]: { dice: 0.9 } } },
            { ...image('i2', 'B', 0.9), metrics: { raw: { dice: 0.9 }, [group]: { dice: 0.1 } } },
        ];
        const { result } = setup(true, group, images);
        await waitFor(() => expect(result.current.images).toHaveLength(2));
        act(() => result.current.setSort('dice'));
        expect(result.current.images.map((item) => item.id)).toEqual(['i2', 'i1']);
    });

    it('loads only the microscopy and prediction volumes in prediction mode, even when the reference is allowed', async () => {
        const { result } = setup(true);
        await waitFor(() => expect(result.current.volumes.data).toHaveLength(2));
        expect(result.current.overlay).toBe('prediction');
        expect(get.mock.calls.some(([url]) => String(url).endsWith('/reference'))).toBe(false);
    });
});
