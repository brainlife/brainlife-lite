import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { IPublicationDetail } from '@/domains/publication/Publication.model';
import PublicationSettingsAppearance from './PublicationSettingsAppearance';

function renderAppearance(heroGradient: string | undefined, onPublicationChange = vi.fn()) {
    const publication = { slug: 'pub', heroGradient } as IPublicationDetail;
    render(<PublicationSettingsAppearance publication={publication} onPublicationChange={onPublicationChange} />);
    return onPublicationChange;
}

describe('PublicationSettingsAppearance hero swatches', () => {
    it('marks only the selected swatch and keeps its accessible name', () => {
        renderAppearance('forest');

        expect(screen.getAllByText('Selected')).toHaveLength(1);
        const forest = screen.getByRole('button', { name: 'Forest' });
        expect(forest).toHaveAttribute('aria-pressed', 'true');
        expect(forest).toContainElement(screen.getByText('Selected'));
        expect(screen.getByRole('button', { name: 'Ocean' })).toHaveAttribute('aria-pressed', 'false');
    });

    it('selects Ocean by default', () => {
        renderAppearance(undefined);

        expect(screen.getByRole('button', { name: 'Ocean' })).toHaveAttribute('aria-pressed', 'true');
    });

    it('reports the clicked gradient', () => {
        const onPublicationChange = renderAppearance('ocean');

        fireEvent.click(screen.getByRole('button', { name: 'Slate' }));

        expect(onPublicationChange).toHaveBeenCalledWith(expect.objectContaining({ heroGradient: 'slate' }));
    });
});
