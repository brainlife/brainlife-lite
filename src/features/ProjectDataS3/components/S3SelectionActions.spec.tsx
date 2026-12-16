import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { S3Item } from '../s3.helpers';
import S3SelectionActions from './S3SelectionActions';

vi.mock('./S3SelectionReferences', () => ({ default: () => null }));

const items: S3Item[] = [{ name: 'a.txt', path: 'a.txt', type: 'file', selected: true }];

it('labels the download button and wires each button to its callback', () => {
    const handlers = {
        onSelectionClear: vi.fn(),
        onDownload: vi.fn(),
        onPathsCopy: vi.fn(),
        onUseWithApps: vi.fn(),
    };
    render(<S3SelectionActions projectId="p" selectedItems={items} {...handlers} />);

    fireEvent.click(screen.getByRole('button', { name: 'Unselect all' }));
    fireEvent.click(screen.getByRole('button', { name: 'Download a.txt' }));
    fireEvent.click(screen.getByRole('button', { name: 'Copy Path' }));
    fireEvent.click(screen.getByRole('button', { name: 'Use with apps' }));

    expect(handlers.onSelectionClear).toHaveBeenCalledTimes(1);
    expect(handlers.onDownload).toHaveBeenCalledTimes(1);
    expect(handlers.onPathsCopy).toHaveBeenCalledTimes(1);
    expect(handlers.onUseWithApps).toHaveBeenCalledTimes(1);
});
