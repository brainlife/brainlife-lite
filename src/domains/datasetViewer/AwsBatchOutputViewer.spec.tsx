import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import AwsBatchOutputViewer from './AwsBatchOutputViewer';
import { prepareTaskHtml } from '@/domains/awsBatch/awsBatchOutput';
const mocks = vi.hoisted(() => ({ get: vi.fn(), s3Get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
vi.mock('@/lib/plainHttp', () => ({ default: { get: mocks.s3Get } }));
beforeEach(() => {
    mocks.get.mockReset();
    mocks.s3Get.mockReset();
    mocks.get.mockImplementation((_url: string, config: { params: { p: string } }) =>
        Promise.resolve({ data: { url: `https://bucket.example/${config.params.p}?signature=test` } })
    );
});
afterEach(() => {
    cleanup();
    vi.useRealTimers();
});
it('loads HTML from S3 without an Authorization header and signs its JSON link', async () => {
    mocks.s3Get.mockResolvedValue({
        status: 200,
        data: '<h1>Inspection</h1><a href="html/report.json">JSON</a>',
    });
    render(<AwsBatchOutputViewer source={{ taskId: 'task', subdir: 'report', mode: 'html' }} />);
    const frame = await screen.findByTitle('AWS Batch HTML report');
    expect(frame.getAttribute('srcdoc')).toContain('https://bucket.example/report/html/report.json?signature=test');
    expect(frame.getAttribute('sandbox')).not.toContain('allow-same-origin');
    expect(mocks.s3Get.mock.calls[0][1]).toMatchObject({
        signal: expect.any(AbortSignal),
        withCredentials: false,
    });
    expect(mocks.s3Get.mock.calls[0][1]).not.toHaveProperty('headers');
    expect(mocks.get.mock.calls.every(([url]) => url.includes('/s3download'))).toBe(true);
});
it('uses S3 folder listings instead of SSH for the file viewer', async () => {
    mocks.get.mockResolvedValue({ data: { files: [{ filename: 'html', directory: true }] } });
    render(<AwsBatchOutputViewer source={{ taskId: 'task', subdir: 'report', mode: 'raw' }} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Folder: html' }));
    await screen.findByText('/report/html');
    expect(mocks.get.mock.calls[1][1].params.p).toBe('report/html');
    expect(mocks.get.mock.calls.every(([url]) => url.includes('/s3ls'))).toBe(true);
});
it('shows download failures instead of an indefinite spinner', async () => {
    mocks.s3Get.mockResolvedValue({ status: 403, data: '' });
    render(<AwsBatchOutputViewer source={{ taskId: 'task', mode: 'html' }} />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load');
    expect(screen.queryByRole('progressbar')).toBeNull();
});
it('times out a pending S3 request and can retry', async () => {
    vi.useFakeTimers();
    mocks.s3Get.mockImplementation(
        (_url: string, { signal }: { signal: AbortSignal }) =>
            new Promise((_, reject) => signal.addEventListener('abort', () => reject(new Error('aborted'))))
    );
    render(<AwsBatchOutputViewer source={{ taskId: 'task', mode: 'html' }} />);
    await act(async () => {
        await Promise.resolve();
    });
    await act(async () => {
        await vi.advanceTimersByTimeAsync(30000);
    });
    expect(screen.getByRole('alert')).toHaveTextContent('Loading timed out');
    mocks.s3Get.mockResolvedValue({ status: 200, data: '<h1>Recovered</h1>' });
    fireEvent.click(screen.getByRole('button', { name: 'Reload output' }));
    await act(async () => {
        await Promise.resolve();
    });
    expect(screen.getByTitle('AWS Batch HTML report').getAttribute('srcdoc')).toContain('Recovered');
});
it('keeps anchors and external URLs, and resolves local assets without accepting an injected base', async () => {
    const html = await prepareTaskHtml(
        '<base href="https://wrong.example/"><a href="#section">Jump</a><a href="https://external.example">External</a><img src="images/plot.png">',
        'task',
        'report/index.html',
        new AbortController().signal
    );
    expect(html).not.toContain('<base');
    expect(html).toContain('href="#section"');
    expect(html).toContain('href="https://external.example"');
    expect(html).toContain('https://bucket.example/report/images/plot.png?signature=test');
});
