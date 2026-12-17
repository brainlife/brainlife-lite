import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PrfViewer from './PrfViewer';

interface LegacyViewerWindow extends Window {
    config?: {
        urlbase: string;
    };
}

describe('PrfViewer', () => {
    it('configures the legacy viewer data base before mounting its iframe', () => {
        const legacyWindow = window as LegacyViewerWindow;
        const previousConfig = { urlbase: '/previous' };
        legacyWindow.config = previousConfig;

        const view = render(<PrfViewer dataBaseUrl="/api/warehouse/pub/pub-1/viz-data/group-1/0/" />);

        expect(legacyWindow.config).toEqual({
            urlbase: `${window.location.origin}/api/warehouse/pub/pub-1/viz-data/group-1/0`,
        });
        expect(screen.getByTitle('pRF viewer').tagName).toBe('IFRAME');
        expect(screen.getByTitle('pRF viewer')).not.toHaveAttribute('src');
        expect(screen.getByTitle('pRF viewer')).toHaveAttribute(
            'srcdoc',
            expect.stringContaining('<base href="https://brainlife.io/ui/prfview/">')
        );
        expect(screen.getByTitle('pRF viewer')).toHaveAttribute(
            'srcdoc',
            expect.stringContaining('<script src="main.js" defer>')
        );

        view.unmount();
        expect(legacyWindow.config).toBe(previousConfig);
    });
});
