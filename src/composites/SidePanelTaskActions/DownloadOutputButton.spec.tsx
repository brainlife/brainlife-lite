import { fireEvent, render, screen } from '@testing-library/react';
import DownloadOutputButton from './DownloadOutputButton';

const { useDownloadTaskFiles, downloadTaskFiles } = vi.hoisted(() => {
    const downloadTaskFiles = vi.fn(() => false);
    return { downloadTaskFiles, useDownloadTaskFiles: vi.fn(() => downloadTaskFiles) };
});
vi.mock('@/domains/taskFile/useDownloadTaskFiles', () => ({ default: useDownloadTaskFiles }));

it('downloads the task output with the token it is given', () => {
    const output = { id: 'out', subdir: 'out-dir', datatype: 'type' };
    render(
        <DownloadOutputButton taskId="task-1" output={output} token="test-token">
            Download
        </DownloadOutputButton>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Download' }));

    expect(useDownloadTaskFiles).toHaveBeenCalledWith('test-token');
    expect(downloadTaskFiles).toHaveBeenCalledWith('task-1', output);
});
