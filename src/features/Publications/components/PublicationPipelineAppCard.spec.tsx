import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PublicationPipelineAppCard from './PublicationPipelineAppCard';

const app = { _id: 'app-1', name: 'Tractography', desc: 'Tracks things', doi: '10.1/app' };

function styleRules(element: Element): string {
    const classNames = [...element.classList].filter((className) => className.startsWith('css-'));
    return [...document.styleSheets]
        .flatMap((sheet) => [...sheet.cssRules])
        .map((rule) => rule.cssText.replace(/\s+/g, ''))
        .filter((cssText) => classNames.some((className) => cssText.includes(`.${className}`)))
        .join('');
}

describe('PublicationPipelineAppCard', () => {
    it('links to the app and shows its name, description and DOI', () => {
        render(<PublicationPipelineAppCard app={app as never} />);

        expect(screen.getByRole('link')).toHaveAttribute('href', '/apps/app-1');
        expect(screen.getByText('Tractography')).toBeInTheDocument();
        expect(screen.getByText('Tracks things')).toBeInTheDocument();
        expect(screen.getByText('10.1/app')).toBeInTheDocument();
    });

    it('shows the first letter of the name when the app has no avatar', () => {
        render(<PublicationPipelineAppCard app={app as never} />);

        expect(screen.getByText('T')).toBeInTheDocument();
    });

    it('moves and tints the link icon only while the card is hovered', () => {
        const { container } = render(<PublicationPipelineAppCard app={app as never} />);
        const icon = container.querySelector('svg') as SVGElement;
        expect(styleRules(icon)).not.toContain('translateX(2px)');

        fireEvent.mouseEnter(screen.getByRole('link'));
        expect(styleRules(icon)).toContain('transform:translateX(2px)');

        fireEvent.mouseLeave(screen.getByRole('link'));
        expect(styleRules(icon)).not.toContain('translateX(2px)');
    });
});
