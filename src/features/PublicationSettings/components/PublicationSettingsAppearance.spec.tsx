import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { IPublicationDetail } from '@/domains/publication/Publication.model';
import PublicationSettingsAppearance from './PublicationSettingsAppearance';

function renderAppearance(heroGradient: string | undefined, onPublicationChange = vi.fn()) {
    const publication = { slug: 'pub', heroGradient } as IPublicationDetail;
    render(<PublicationSettingsAppearance publication={publication} onPublicationChange={onPublicationChange} />);
    return onPublicationChange;
}

// jsdom drops linear-gradient values from computed styles, so read the element's own emotion rules instead.
function ownCssRules(element: HTMLElement) {
    const css = [...document.head.querySelectorAll('style')].map((style) => style.textContent).join('\n');
    return [...element.classList]
        .filter((className) => className.startsWith('css-'))
        .map((className) => css.match(new RegExp(`\\.${className}\\{[^}]*\\}`))?.[0] ?? '')
        .join('\n');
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

    it('gives each swatch its own gradient and only the selected one the raised look', () => {
        renderAppearance('forest');

        const forest = screen.getByRole('button', { name: 'Forest' });
        const ocean = screen.getByRole('button', { name: 'Ocean' });
        expect(ownCssRules(forest)).toContain('#0e3b1f');
        expect(ownCssRules(ocean)).toContain('#0b3d91');
        expect(forest).toHaveStyle({ transform: 'translateY(-1px) scale(1.01)' });
        expect(ocean).not.toHaveStyle({ transform: 'translateY(-1px) scale(1.01)' });
    });

    it('renders swatches as plain buttons so a click never submits a form', () => {
        renderAppearance('ocean');

        for (const swatch of screen.getAllByRole('button', { pressed: false })) {
            expect(swatch).toHaveAttribute('type', 'button');
        }
    });
});
