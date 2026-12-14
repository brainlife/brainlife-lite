import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import JsonDatatypeViewer from './JsonDatatypeViewer';
vi.mock('@/components/TextPreviewDialog', () => ({
    default: ({ fileName, sourceUrl }: { fileName: string; sourceUrl: string }) => (
        <div data-testid="preview" data-url={sourceUrl}>
            {fileName}
        </div>
    ),
}));
afterEach(cleanup);
it('lets users switch between JSON files using the existing preview', () => {
    render(
        <JsonDatatypeViewer
            files={[
                { name: 'metrics.json', url: '/metrics' },
                { name: 'labels.json', url: '/labels' },
            ]}
        />
    );
    expect(screen.getByTestId('preview')).toHaveAttribute('data-url', '/metrics');
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'JSON file' }));
    fireEvent.click(screen.getByRole('option', { name: 'labels.json' }));
    expect(screen.getByTestId('preview')).toHaveAttribute('data-url', '/labels');
});
it('explains when there are no JSON files', () => {
    render(<JsonDatatypeViewer files={[]} />);
    expect(screen.getByRole('alert')).toHaveTextContent('No JSON files');
});
