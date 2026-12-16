import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import type { S3Item } from '../s3.helpers';
import { formatS3Date, getS3Url } from '../s3.helpers';
import FilesTableS3 from './FilesTableS3';

vi.mock('./S3PreviewModal', () => ({
    default: ({ isOpen, files, onClose }: { isOpen: boolean; files: S3Item[]; onClose: () => void }) =>
        isOpen ? (
            <div data-testid="visual-preview">
                {files.map((file) => file.name).join(',')}
                <button onClick={onClose}>close visual</button>
            </div>
        ) : null,
}));
vi.mock('@/ui/TextPreviewDialog', () => ({
    default: (props: {
        open: boolean;
        fileName: string;
        sourceUrl: string | null;
        onClose: () => void;
        onDownload?: () => void;
    }) =>
        props.open ? (
            <div data-testid="text-preview">
                <span data-testid="text-preview-source">{`${props.fileName}|${props.sourceUrl}`}</span>
                <button onClick={props.onClose}>close text</button>
                <button onClick={props.onDownload}>download text</button>
            </div>
        ) : null,
}));

const modified = '2024-03-05T14:07:00';
const items: S3Item[] = [
    { name: 'scan.png', path: 'data/scan.png', type: 'file', selected: false, size: 2048, modified },
    { name: 'notes.txt', path: 'data/notes.txt', type: 'file', selected: true },
    { name: 'raw', path: 'data/raw/', type: 'folder', selected: false, size: 4096 },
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
const headerCell = (label: string) => screen.getByText(label).closest('th') as HTMLElement;
const arrow = (label: string) => headerCell(label).querySelector('svg') as SVGElement;

beforeEach(() => vi.clearAllMocks());

it('opens the visual preview for a visualizable file and closes it', () => {
    render(<FilesTableS3 {...props} />);

    fireEvent.click(within(row('scan.png')).getByTitle('Visualize'));

    expect(screen.getByTestId('visual-preview')).toHaveTextContent('scan.png');
    expect(screen.queryByTestId('text-preview')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'close visual' }));
    expect(screen.queryByTestId('visual-preview')).not.toBeInTheDocument();
});

it('opens the text preview for a text file, downloads it in a new tab and closes it', () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    render(<FilesTableS3 {...props} />);
    const url = getS3Url(undefined, 'bucket', 'data/', 'notes.txt');

    fireEvent.click(within(row('notes.txt')).getByTitle('Preview'));

    expect(screen.getByTestId('text-preview-source').textContent).toBe(`notes.txt|${url}`);
    expect(screen.queryByTestId('visual-preview')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'download text' }));
    expect(open).toHaveBeenCalledWith(url, '_blank');
    fireEvent.click(screen.getByRole('button', { name: 'close text' }));
    expect(screen.queryByTestId('text-preview')).not.toBeInTheDocument();
    open.mockRestore();
});

it('opens every visualizable file with Visualize All and tells the parent', () => {
    render(<FilesTableS3 {...props} />);

    fireEvent.click(screen.getByRole('button', { name: 'Visualize All (1)' }));

    expect(screen.getByTestId('visual-preview')).toHaveTextContent('scan.png');
    expect(props.onVisualizeAll).toHaveBeenCalledWith([items[0]]);
});

it('hides Visualize All without a bucket or without visualizable files', () => {
    const { rerender } = render(<FilesTableS3 {...props} bucketName="" />);
    expect(screen.queryByRole('button', { name: /Visualize All/ })).not.toBeInTheDocument();

    rerender(<FilesTableS3 {...props} s3Items={items.slice(1)} />);
    expect(screen.queryByRole('button', { name: /Visualize All/ })).not.toBeInTheDocument();
});

it('shows each row with its selection, icon, type, size and date', () => {
    render(<FilesTableS3 {...props} />);
    const imageRow = row('scan.png');
    const folderRow = row('raw');

    expect(within(imageRow).getByRole('checkbox')).not.toBeChecked();
    expect(within(row('notes.txt')).getByRole('checkbox')).toBeChecked();
    expect(within(imageRow).getByText('png')).toBeInTheDocument();
    expect(within(imageRow).getByText('2.05 kB')).toBeInTheDocument();
    expect(within(imageRow).getByText(formatS3Date(modified))).toBeInTheDocument();
    expect(imageRow.querySelector('.lucide-file')).not.toBeNull();
    expect(folderRow.querySelector('.lucide-folder')).not.toBeNull();
    expect(within(folderRow).queryByText('4.1 kB')).not.toBeInTheDocument();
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

it('shows each sort direction on its arrow', () => {
    render(<FilesTableS3 {...props} sortByName="asc" sortBySize="desc" />);

    expect(arrow('Size').getAttribute('style')).toContain('rotate(180deg)');
    expect(arrow('Name').getAttribute('style')).toContain('rotate(0deg)');
    expect(arrow('Name').getAttribute('stroke')).toBe('var(--mui-palette-primary-main)');
    expect(arrow('Modified').getAttribute('stroke')).toBe('var(--mui-palette-secondary-dark)');
});

it('calls the matching toggle for each sort button', () => {
    render(<FilesTableS3 {...props} />);

    fireEvent.click(within(headerCell('Name')).getByRole('button'));
    fireEvent.click(within(headerCell('Size')).getByRole('button'));
    fireEvent.click(within(headerCell('Modified')).getByRole('button'));

    expect(props.toggleNameSort).toHaveBeenCalledTimes(1);
    expect(props.toggleSizeSort).toHaveBeenCalledTimes(1);
    expect(props.toggleModifiedSort).toHaveBeenCalledTimes(1);
});
