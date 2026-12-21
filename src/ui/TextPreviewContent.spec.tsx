import { cleanup, render, screen } from '@testing-library/react';
import { ComponentProps, createRef } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import TextPreviewContent from './TextPreviewContent';

vi.mock('@monaco-editor/react', () => ({
    default: ({ value, options }: { value: string; options: { folding: boolean; fontSize: number } }) => (
        <pre aria-label="Text editor" data-folding={options.folding} data-font-size={options.fontSize}>
            {value}
        </pre>
    ),
}));
vi.mock('./JsonTreeView', () => ({ default: () => <div>json tree</div> }));

afterEach(cleanup);

const renderContent = (props: Partial<ComponentProps<typeof TextPreviewContent>>) => {
    const preContainerRef = createRef<HTMLPreElement>();
    const { container } = render(
        <TextPreviewContent
            loading={false}
            error={null}
            previewKind="text"
            showJsonTree={false}
            parsedJson={null}
            content="# Raw content"
            fileName="notes.txt"
            lineNumbers="on"
            handleEditorMount={vi.fn()}
            preContainerRef={preContainerRef}
            canHighlightPre={false}
            searchHighlightedHtml="<mark>search html</mark>"
            highlightedJsonHtml="<b>json html</b>"
            showMarkdownRaw={false}
            {...props}
        />
    );
    return { container, preContainerRef };
};

it('shows the spinner while loading, even with an error', () => {
    renderContent({ loading: true, error: 'Failed' });
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).toBeNull();
});

it('shows the error in place of the content', () => {
    const { container } = renderContent({ error: 'Failed' });
    expect(screen.getByRole('alert')).toHaveTextContent('Failed');
    expect(container).not.toHaveTextContent('Raw content');
});

it.each([
    ['text', 'false'],
    ['code', 'true'],
] as const)('opens %s in the editor with folding %s', (previewKind, folding) => {
    renderContent({ previewKind });
    expect(screen.getByLabelText('Text editor')).toHaveTextContent('# Raw content');
    expect(screen.getByLabelText('Text editor')).toHaveAttribute('data-folding', folding);
    expect(screen.getByLabelText('Text editor')).toHaveAttribute('data-font-size', '13');
});

it('uses the small editor font when compact', () => {
    renderContent({ compact: true });
    expect(screen.getByLabelText('Text editor')).toHaveAttribute('data-font-size', '11');
});

it('shows falsy parsed JSON as a tree', () => {
    renderContent({ previewKind: 'json', showJsonTree: true, parsedJson: 0 });
    expect(screen.getByText('json tree')).toBeInTheDocument();
});

it.each([
    ['the tree is off', { showJsonTree: false, parsedJson: {} }, '<b>json html</b>'],
    ['the JSON did not parse', { showJsonTree: true, parsedJson: null }, '<b>json html</b>'],
    ['a search is active', { showJsonTree: false, canHighlightPre: true }, '<mark>search html</mark>'],
])('shows JSON as highlighted text when %s', (_, props, html) => {
    const { preContainerRef } = renderContent({ previewKind: 'json', ...props });
    expect(preContainerRef.current?.innerHTML).toBe(html);
    expect(screen.queryByText('json tree')).toBeNull();
});

it.each([
    [false, '# Raw content'],
    [true, '<mark>search html</mark>'],
])('shows raw Markdown when search highlighting is %s', (canHighlightPre, html) => {
    const { preContainerRef } = renderContent({ previewKind: 'markdown', showMarkdownRaw: true, canHighlightPre });
    expect(preContainerRef.current?.innerHTML).toBe(html);
});

it('renders Markdown when raw view is off', () => {
    const { preContainerRef } = renderContent({ previewKind: 'markdown' });
    expect(screen.getByRole('heading', { name: 'Raw content' })).toBeInTheDocument();
    expect(preContainerRef.current).toBeNull();
});
