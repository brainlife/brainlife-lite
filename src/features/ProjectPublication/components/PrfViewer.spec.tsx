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

        expect(legacyWindow.config).toEqual({ urlbase: '/api/warehouse/pub/pub-1/viz-data/group-1/0' });
        expect(screen.getByTitle('pRF viewer')).toHaveAttribute('src', '/ui/prfview/');

        view.unmount();
        expect(legacyWindow.config).toBe(previousConfig);
    });
});
