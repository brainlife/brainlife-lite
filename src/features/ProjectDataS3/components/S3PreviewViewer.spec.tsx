import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { S3Item } from '../s3.helpers';
import S3PreviewViewer from './S3PreviewViewer';

vi.mock('@/domains/project/NeuroglancerViewer', () => ({
    default: ({ fileName, onError }: { fileName: string; onError: (e: string) => void }) => (
        <button onClick={() => onError('boom')}>neuroglancer {fileName}</button>
    ),
}));

const file = (name: string, type: S3Item['type'] = 'file'): S3Item => ({ name, path: name, type, selected: false });

function renderViewer(currentFile: S3Item, overrides: Partial<Parameters<typeof S3PreviewViewer>[0]> = {}) {
    const handlers = { onPreviewLoad: vi.fn(), onPreviewError: vi.fn(), onNeuroglancerError: vi.fn() };
    render(
        <S3PreviewViewer
            currentFile={currentFile}
            currentFileUrl="https://s3/file"
            bucketName="b"
            currentPath="p/"
            project={undefined}
            iframeLoading={false}
            iframeError={null}
            tiffPreviewUrl={null}
            {...handlers}
            {...overrides}
        />
    );
    return handlers;
}

it('uses neuroglancer for nifti files and reports its errors with the file name', () => {
    const { onNeuroglancerError } = renderViewer(file('brain.nii.gz'));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    fireEvent.click(screen.getByText('neuroglancer brain.nii.gz'));
    expect(onNeuroglancerError).toHaveBeenCalledWith('Failed to load brain.nii.gz: boom');
});

it('shows a plain image and reports its load and error', () => {
    const { onPreviewLoad, onPreviewError } = renderViewer(file('a.png'));
    const img = screen.getByRole('img', { name: 'a.png' });
    expect(img).toHaveAttribute('src', 'https://s3/file');
    fireEvent.load(img);
    fireEvent.error(img);
    expect(onPreviewLoad).toHaveBeenCalledTimes(1);
    expect(onPreviewError).toHaveBeenCalledWith('Failed to load image preview');
});

it('shows the decoded preview for a tiff once it exists, and nothing before', () => {
    renderViewer(file('a.tif'));
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    renderViewer(file('b.tif'), { tiffPreviewUrl: 'data:png' });
    expect(screen.getByRole('img', { name: 'b.tif' })).toHaveAttribute('src', 'data:png');
});

it('shows the loading skeleton and the error alert over the preview', () => {
    renderViewer(file('a.png'), { iframeLoading: true, iframeError: 'bad image' });
    expect(screen.getByRole('alert')).toHaveTextContent('bad image');
    expect(document.querySelector('.MuiSkeleton-root')).toBeInTheDocument();
    expect(document.querySelector('img')).toHaveStyle({ display: 'none' });
});

it('shows neither the skeleton nor the alert when the preview is ready', () => {
    renderViewer(file('a.png'));
    expect(document.querySelector('.MuiSkeleton-root')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('renders other files in an iframe saying they cannot be previewed', () => {
    const { onPreviewLoad } = renderViewer(file('notes.txt'));
    const iframe = document.querySelector('iframe') as HTMLIFrameElement;
    expect(iframe.getAttribute('srcdoc')).toContain('Preview not supported for .txt files');
    fireEvent.load(iframe);
    expect(onPreviewLoad).toHaveBeenCalledTimes(1);
});
