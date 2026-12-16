import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { S3Item } from '../s3.helpers';
import useCopySelectedS3Urls from './useCopySelectedS3Urls';

const { enqueueSnackbar } = vi.hoisted(() => ({ enqueueSnackbar: vi.fn() }));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar }) }));
vi.mock('../s3.helpers', () => ({
    getS3Url: (_project: unknown, bucket: string, path: string) => `s3://${bucket}/${path}`,
}));

const writeText = vi.fn();
const item = (path: string): S3Item => ({ name: path, path, type: 'file', selected: true });

beforeEach(() => {
    Object.assign(navigator, { clipboard: { writeText } });
});
afterEach(() => vi.clearAllMocks());

it('does nothing when nothing is selected', async () => {
    const { result } = renderHook(() => useCopySelectedS3Urls(undefined, []));
    await result.current();
    expect(writeText).not.toHaveBeenCalled();
    expect(enqueueSnackbar).not.toHaveBeenCalled();
});

it('copies one URL per line and says so, using the default bucket without a project', async () => {
    const { result } = renderHook(() => useCopySelectedS3Urls(undefined, [item('a'), item('b')]));
    await result.current();
    expect(writeText).toHaveBeenCalledWith('s3://apex-connects/a\ns3://apex-connects/b');
    expect(enqueueSnackbar).toHaveBeenCalledWith('URLs copied to clipboard', { variant: 'success' });
});

it('uses the singular message for one item and the project bucket', async () => {
    const project = { storage_config: { bucket: 'mine' } } as never;
    const { result } = renderHook(() => useCopySelectedS3Urls(project, [item('a')]));
    await result.current();
    expect(writeText).toHaveBeenCalledWith('s3://mine/a');
    expect(enqueueSnackbar).toHaveBeenCalledWith('URL copied to clipboard', { variant: 'success' });
});

it('reports a clipboard failure', async () => {
    writeText.mockRejectedValueOnce(new Error('denied'));
    const { result } = renderHook(() => useCopySelectedS3Urls(undefined, [item('a')]));
    await result.current();
    expect(enqueueSnackbar).toHaveBeenCalledWith('Unable to copy URLs to clipboard', { variant: 'error' });
});
