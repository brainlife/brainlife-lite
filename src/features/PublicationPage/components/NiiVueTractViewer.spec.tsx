import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import NiiVueTractViewer, { buildNiiVueTractConfig } from './NiiVueTractViewer';

const files = [
    { url: '/api/warehouse/pub/pub-1/viz-data/group-1/0/leftArc.tck', name: 'leftArc.tck', size: 10 },
    { url: 'https://brainlife.io/api/warehouse/pub/pub-1/viz-data/group-1/0/rightArc.tck', name: 'rightArc.tck' },
];

describe('buildNiiVueTractConfig', () => {
    it('sends tck bundles as the checklist with absolute URLs', () => {
        expect(buildNiiVueTractConfig('neuro/tcks', files, 'https://connects.brainlife.io')).toEqual({
            datatype: 'neuro/tcks',
            meshes: [
                {
                    url: 'https://connects.brainlife.io/api/warehouse/pub/pub-1/viz-data/group-1/0/leftArc.tck',
                    name: 'leftArc.tck',
                    size: 10,
                },
                {
                    url: 'https://brainlife.io/api/warehouse/pub/pub-1/viz-data/group-1/0/rightArc.tck',
                    name: 'rightArc.tck',
                },
            ],
        });
    });

    it('sends single-file tractograms as files', () => {
        const config = buildNiiVueTractConfig('neuro/track/trk', [files[1]], 'https://connects.brainlife.io');
        expect(config).toEqual({ datatype: 'neuro/track/trk', files: [files[1]] });
    });
});

describe('NiiVueTractViewer', () => {
    it('loads the deployed viewer and answers its ready message with the config', () => {
        render(<NiiVueTractViewer datatype="neuro/tcks" files={files} />);
        const frame = screen.getByTitle('NiiVue tract viewer') as HTMLIFrameElement;
        expect(frame).toHaveAttribute('src', 'https://brainlife.io/ui/niivue/');

        const frameWindow = frame.contentWindow as Window;
        const postMessage = vi.spyOn(frameWindow, 'postMessage').mockImplementation(() => {});

        // A message from another origin is ignored.
        window.dispatchEvent(
            new MessageEvent('message', {
                data: { type: 'niivue-ready' },
                origin: 'https://evil.example',
                source: frameWindow,
            })
        );
        expect(postMessage).not.toHaveBeenCalled();

        window.dispatchEvent(
            new MessageEvent('message', {
                data: { type: 'niivue-ready' },
                origin: 'https://brainlife.io',
                source: frameWindow,
            })
        );
        expect(postMessage).toHaveBeenCalledWith(
            {
                type: 'niivue-config',
                config: buildNiiVueTractConfig('neuro/tcks', files, window.location.origin),
            },
            'https://brainlife.io'
        );
    });
});
