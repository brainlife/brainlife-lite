import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import type { S3Item } from '../s3.helpers';
import FilesTableS3 from './FilesTableS3';

vi.mock('./S3PreviewModal', () => ({
    default: ({ isOpen, files }: { isOpen: boolean; files: S3Item[] }) =>
        isOpen ? <div data-testid="visual-preview">{files.map((file) => file.name).join(',')}</div> : null,
}));
vi.mock('@/ui/TextPreviewDialog', () => ({
    default: ({ open, fileName, sourceUrl }: { open: boolean; fileName: string; sourceUrl: string | null }) =>
        open ? <div data-testid="text-preview">{`${fileName}|${sourceUrl}`}</div> : null,
}));

const items: S3Item[] = [
    { name: 'scan.png', path: 'data/scan.png', type: 'file', selected: false, size: 2048 },
    { name: 'notes.txt', path: 'data/notes.txt', type: 'file', selected: true },
    { name: 'raw', path: 'data/raw/', type: 'folder', selected: false },
];

const props = {
    handleUpdateSelection: vi.fn(),
    handleClick: vi.fn(),
    onScrollToEnd: vi.fn(),
    onClickDownload: vi.fn(),
    onUseWithApps: vi.fn(),
    onVisualizeAll: vi.fn(),
    toggleSizeSort: vi.fn(),
    toggleModifiedSort: vi.fn(),
    toggleNameSort: vi.fn(),
    s3Items: items,
    isLoading: false,
    sortBySize: undefined,
    sortByModified: undefined,
    sortByName: undefined,
    bucketName: 'bucket',
    currentPath: 'data/',
};

const row = (name: string) => screen.getByText(name).closest('tr') as HTMLElement;

beforeEach(() => vi.clearAllMocks());

it('opens the visual preview for a visualizable file', () => {
    render(<FilesTableS3 {...props} />);

    fireEvent.click(within(row('scan.png')).getByTitle('Visualize'));

    expect(screen.getByTestId('visual-preview')).toHaveTextContent('scan.png');
    expect(screen.queryByTestId('text-preview')).not.toBeInTheDocument();
});

it('opens the text preview for a text file', () => {
    render(<FilesTableS3 {...props} />);

    fireEvent.click(within(row('notes.txt')).getByTitle('Preview'));

    expect(screen.getByTestId('text-preview')).toHaveTextContent('notes.txt|');
    expect(screen.queryByTestId('visual-preview')).not.toBeInTheDocument();
});

it('opens every visualizable file with Visualize All and tells the parent', () => {
    render(<FilesTableS3 {...props} />);

    fireEvent.click(screen.getByRole('button', { name: 'Visualize All (1)' }));

    expect(screen.getByTestId('visual-preview')).toHaveTextContent('scan.png');
    expect(props.onVisualizeAll).toHaveBeenCalledWith([items[0]]);
});

it('passes row actions to the parent with the row item', () => {
    render(<FilesTableS3 {...props} />);
    const folderRow = row('raw');

    expect(within(folderRow).queryByTitle('Visualize')).not.toBeInTheDocument();
    fireEvent.click(within(folderRow).getByText('raw'));
    fireEvent.click(within(folderRow).getByRole('checkbox'));
    fireEvent.click(within(folderRow).getByTitle('Download'));
    fireEvent.click(within(folderRow).getByTitle('Use with apps'));

    expect(props.handleClick).toHaveBeenCalledWith(items[2]);
    expect(props.handleUpdateSelection).toHaveBeenCalledWith(items[2]);
    expect(props.onClickDownload).toHaveBeenCalledWith(items[2]);
    expect(props.onUseWithApps).toHaveBeenCalledWith(items[2]);
});

it('loads the next page near the bottom unless already loading', () => {
    const { container, rerender } = render(<FilesTableS3 {...props} />);
    const scroller = container.querySelector('table')?.parentElement as HTMLElement;
    Object.defineProperties(scroller, {
        scrollTop: { value: 460, configurable: true },
        clientHeight: { value: 500, configurable: true },
        scrollHeight: { value: 1000, configurable: true },
    });

    fireEvent.scroll(scroller);
    expect(props.onScrollToEnd).toHaveBeenCalledTimes(1);

    rerender(<FilesTableS3 {...props} isLoading />);
    fireEvent.scroll(scroller);
    expect(props.onScrollToEnd).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
});

it('rotates the sort arrow for a descending sort and calls the toggle', () => {
    render(<FilesTableS3 {...props} sortBySize="desc" />);
    const header = screen.getByText('Size').closest('th') as HTMLElement;

    expect(header.querySelector('svg')?.getAttribute('style')).toContain('rotate(180deg)');
    expect(
        (screen.getByText('Name').closest('th') as HTMLElement).querySelector('svg')?.getAttribute('style')
    ).toContain('rotate(0deg)');
    fireEvent.click(within(header).getByRole('button'));
    expect(props.toggleSizeSort).toHaveBeenCalledTimes(1);
});
