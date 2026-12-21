import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { engineApi } from '@/domains/validation/validationEngine';
import InputImagesDownload from './InputImagesDownload';

vi.mock('@/app/AuthContext', () => ({ useAuth: () => ({ auth: { payload: { sub: 1 } } }) }));
vi.mock('@/domains/validation/validationEngine', () => ({ engineApi: { inputManifest: vi.fn() } }));

const inputManifest = vi.mocked(engineApi.inputManifest);
const renderDownload = () =>
    render(
        <QueryClientProvider client={new QueryClient()}>
            <InputImagesDownload />
        </QueryClientProvider>
    );

describe('InputImagesDownload hint', () => {
    it('says it is checking while the image list loads', () => {
        inputManifest.mockReturnValue(new Promise(() => undefined));
        renderDownload();
        expect(screen.getByText('Checking available images…')).toBeTruthy();
    });

    it('points to an administrator when the image list fails', async () => {
        inputManifest.mockRejectedValue(new Error('Offline'));
        renderDownload();
        expect(await screen.findByText(/^Input downloads are not available yet/)).toBeTruthy();
    });

    it('describes the images once the list is loaded', async () => {
        inputManifest.mockResolvedValue({ revision: 'r', fileCount: 2, subjectCount: 1 } as never);
        renderDownload();
        expect(await screen.findByText(/^Microscopy images only/)).toBeTruthy();
    });
});
