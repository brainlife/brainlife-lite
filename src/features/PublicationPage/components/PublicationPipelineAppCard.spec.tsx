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

    it('opens the app in a new tab safely', () => {
        render(<PublicationPipelineAppCard app={app as never} />);

        const link = screen.getByRole('link');
        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });

    it('prefers desc_override over desc', () => {
        render(<PublicationPipelineAppCard app={{ ...app, desc_override: 'Overridden text' } as never} />);

        expect(screen.getByText('Overridden text')).toBeInTheDocument();
        expect(screen.queryByText('Tracks things')).not.toBeInTheDocument();
    });

    it('truncates a description over 120 characters with an ellipsis and keeps 120 as is', () => {
        const { unmount } = render(<PublicationPipelineAppCard app={{ ...app, desc: 'x'.repeat(121) } as never} />);
        expect(screen.getByText('x'.repeat(120) + '…')).toBeInTheDocument();
        unmount();

        render(<PublicationPipelineAppCard app={{ ...app, desc: 'y'.repeat(120) } as never} />);
        expect(screen.getByText('y'.repeat(120))).toBeInTheDocument();
    });

    it('shows A in the fallback avatar when the app has no name', () => {
        render(<PublicationPipelineAppCard app={{ _id: 'app-2' } as never} />);

        expect(screen.getByText('A')).toBeInTheDocument();
    });
});
