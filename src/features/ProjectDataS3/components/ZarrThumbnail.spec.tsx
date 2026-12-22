import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import plainHttp from '@/lib/plainHttp';
import ZarrThumbnail from './ZarrThumbnail';

vi.mock('@/lib/plainHttp', () => ({ default: { head: vi.fn() } }));
const head = vi.mocked(plainHttp.head);

const PLACEHOLDER = 'data:image/png;base64,PLACEHOLDER';

beforeEach(() => {
    const context = {
        createLinearGradient: () => ({ addColorStop: vi.fn() }),
        fillRect: vi.fn(),
        fillText: vi.fn(),
    };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never);
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(PLACEHOLDER);
});
afterEach(() => vi.restoreAllMocks());

const renderThumbnail = () =>
    render(<ZarrThumbnail src="https://bucket.example/image.zarr/" fileName="image.zarr" isVisible />);

it('shows the stored preview image when there is one', async () => {
    head.mockResolvedValue({ status: 200, headers: {} });
    renderThumbnail();
    expect(await screen.findByRole('img')).toHaveAttribute('src', 'https://bucket.example/image.zarr/preview.png');
    expect(head).toHaveBeenCalledWith('https://bucket.example/image.zarr/preview.png', expect.anything());
});

it.each([
    { reason: 'is missing', request: () => Promise.resolve({ status: 404, headers: {} }) },
    { reason: 'cannot be reached', request: () => Promise.reject(new Error('Network Error')) },
])('shows the placeholder when the preview image $reason', async ({ request }) => {
    head.mockImplementation(request);
    renderThumbnail();
    expect(await screen.findByRole('img')).toHaveAttribute('src', PLACEHOLDER);
});
