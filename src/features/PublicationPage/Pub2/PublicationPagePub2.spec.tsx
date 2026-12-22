import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PublicationPagePub2 from './PublicationPagePub2';

const { enqueueSnackbar } = vi.hoisted(() => ({ enqueueSnackbar: vi.fn() }));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar }) }));
vi.mock('@/app/AuthContext', () => ({ useAuth: () => ({ auth: { payload: { sub: 'user-1' } } }) }));
vi.mock('@/domains/project/useProjectPrivileges', () => ({ default: () => ({ canEdit: false }) }));
vi.mock('@/ui/Breadcrumbs', () => ({ default: () => null }));
vi.mock('@/ui/Markdown/Markdown', () => ({ default: () => null }));
vi.mock('@features/PublicationPage/components/PublicationPageRelease', () => ({ default: () => null }));
vi.mock('@features/PublicationPage/components/PublicationVisualizationViewer', () => ({ default: () => null }));
vi.mock('@/features/PublicationPage/components/PublicationPathTree', () => ({ default: () => null }));

const publication = { name: 'A study', create_date: '2024-01-01T00:00:00Z', doi: '10.1/abc', groups: [] };

function renderPage(page: object = publication) {
    return render(
        <MemoryRouter>
            <PublicationPagePub2 publication={page as never} project={undefined} />
        </MemoryRouter>
    );
}

/** Whitespace-free CSS of every rule emotion made for the element's `css-` classes, media rules included. */
function styleRules(element: Element): string {
    const classNames = [...element.classList].filter((className) => className.startsWith('css-'));
    const rules = [...document.styleSheets].flatMap((sheet) => [...sheet.cssRules]);
    return rules
        .map((rule) => rule.cssText.replace(/\s+/g, ''))
        .filter((cssText) => classNames.some((className) => cssText.includes(`.${className}`)))
        .join('');
}

const groupedPublication = {
    name: 'A study',
    groups: [
        {
            name: 'First group',
            desc: 'About it',
            readme: 'Some readme',
            subjects: [
                { label: 'Subject A', paths: ['a'] },
                { label: 'Subject B', paths: ['b'] },
            ],
            visualizations: [{ url: 'https://example.org/a.png', caption: 'A picture' }],
            viewerLinks: [{ url: 'https://example.org/viewer', title: 'Viewer one' }],
            videoPlaylist: [
                { url: 'https://example.org/one.mp4', title: 'Movie one' },
                { url: 'https://example.org/two.mp4', title: 'Movie two' },
            ],
            interactiveVisualizations: [
                { viewer: 'niivue', autoload: false, thumbnail: 'https://example.org/thumb.png' },
                { viewer: 'niivue', autoload: false },
            ],
        },
        { name: 'Second group' },
    ],
};

const PRIMARY_BACKGROUND = 'background:var(--mui-palette-primary-main)';

describe('PublicationPagePub2 citation copy', () => {
    beforeEach(() => enqueueSnackbar.mockReset());
    afterEach(() => vi.unstubAllGlobals());

    it('shows an error snackbar when the clipboard write fails', async () => {
        vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } });
        renderPage();

        fireEvent.click(screen.getByRole('button', { name: 'Copy' }));

        await waitFor(() =>
            expect(enqueueSnackbar).toHaveBeenCalledWith('Unable to copy citation to clipboard', { variant: 'error' })
        );
    });

    it('copies the citation without an error', async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        vi.stubGlobal('navigator', { clipboard: { writeText } });
        renderPage();

        fireEvent.click(screen.getByRole('button', { name: 'Copy' }));

        await waitFor(() => expect(writeText).toHaveBeenCalledWith(expect.stringContaining('A study')));
        expect(enqueueSnackbar).not.toHaveBeenCalled();
    });
});

describe('PublicationPagePub2 conditional styles', () => {
    it('marks only the selected group tab', () => {
        renderPage(groupedPublication);
        const [firstTab] = screen.getAllByText('First group');
        const secondTab = screen.getByText('Second group');

        expect(styleRules(firstTab)).toContain('border-bottom-color:#4fc3f7');
        expect(styleRules(secondTab)).not.toContain('border-bottom-color:#4fc3f7');

        fireEvent.click(secondTab);

        expect(styleRules(secondTab)).toContain('border-bottom-color:#4fc3f7');
        expect(styleRules(screen.getAllByText('First group')[0])).not.toContain('border-bottom-color:#4fc3f7');
    });

    it('highlights the chosen subject button', () => {
        renderPage(groupedPublication);
        const subjectA = screen.getByRole('button', { name: 'Subject A' });
        const subjectB = screen.getByRole('button', { name: 'Subject B' });
        expect(styleRules(subjectA)).toContain(PRIMARY_BACKGROUND);
        expect(styleRules(subjectB)).not.toContain(PRIMARY_BACKGROUND);

        fireEvent.click(subjectB);

        expect(styleRules(subjectB)).toContain(PRIMARY_BACKGROUND);
        expect(styleRules(subjectA)).not.toContain(PRIMARY_BACKGROUND);
    });

    it('highlights the chosen visualization tab and hides the inactive viewer pane', () => {
        renderPage(groupedPublication);
        const imagesTab = screen.getByRole('button', { name: 'Images' });
        const viewerTab = screen.getByRole('button', { name: 'Viewer one' });
        expect(styleRules(imagesTab)).toContain(PRIMARY_BACKGROUND);
        expect(styleRules(viewerTab)).not.toContain(PRIMARY_BACKGROUND);

        fireEvent.click(viewerTab);
        const viewerPane = screen.getByTitle('Viewer one').parentElement as HTMLElement;
        expect(styleRules(viewerTab)).toContain(PRIMARY_BACKGROUND);
        expect(styleRules(imagesTab)).not.toContain(PRIMARY_BACKGROUND);
        expect(styleRules(viewerPane)).not.toContain('display:none');

        fireEvent.click(imagesTab);

        expect(styleRules(viewerPane)).toContain('display:none');
    });

    it('highlights the playing playlist video button', () => {
        renderPage(groupedPublication);
        const movieOne = screen.getByRole('button', { name: 'Movie one' });
        const movieTwo = screen.getByRole('button', { name: 'Movie two' });
        const selectedBackgrounds = (button: Element) => styleRules(button).split('background:#1d4f91').length - 1;
        // The hover rule always carries the selected look, so a selected button has it twice and the others once.
        expect(selectedBackgrounds(movieOne)).toBe(2);
        expect(selectedBackgrounds(movieTwo)).toBe(1);

        fireEvent.click(movieTwo);

        expect(selectedBackgrounds(movieTwo)).toBe(2);
        expect(selectedBackgrounds(movieOne)).toBe(1);
    });

    it('darkens the thumbnail overlay only when the viewer has a thumbnail image', () => {
        renderPage(groupedPublication);
        const [withImage, withoutImage] = screen.getAllByTitle('Click to load viewer');

        expect(styleRules(withImage.firstElementChild as Element)).toContain('background:rgba(0,0,0,0.45)');
        expect(styleRules(withoutImage.firstElementChild as Element)).toContain('background:rgba(0,0,0,0.35)');
        expect(withImage).toHaveStyle({ backgroundImage: 'url(https://example.org/thumb.png)' });
        expect(withoutImage).not.toHaveStyle({ backgroundImage: 'url(https://example.org/thumb.png)' });
    });

    it('fades the collapsed readme and clears the fade when it is expanded', () => {
        renderPage(groupedPublication);
        const fade = document.querySelector('span[aria-hidden="true"]') as HTMLElement;
        const readmeBlock = fade.parentElement as HTMLElement;
        expect(styleRules(readmeBlock)).toContain('max-height:200px');
        expect(styleRules(fade)).toMatch(/opacity:1[;}]/);

        fireEvent.click(within(readmeBlock.parentElement as HTMLElement).getByText('Read More'));

        expect(styleRules(readmeBlock)).toContain('max-height:5000px');
        expect(styleRules(fade)).toMatch(/opacity:0[;}]/);
    });
});

describe('PublicationPagePub2 footer wiring', () => {
    const related = ['A', 'B', 'C', 'D', 'E'].map((letter, index) => ({
        _id: letter,
        title: `Related ${letter}`,
        citationCount: 10 - index,
    }));

    it('resets the expanded related articles when a different publication is shown', () => {
        const first = { ...publication, _id: 'pub-1', relatedPapers: related };
        const view = renderPage(first);
        fireEvent.click(screen.getByRole('button', { name: 'Show More Related Articles' }));
        expect(screen.getAllByText(/^Related [A-E]$/)).toHaveLength(5);

        view.rerender(
            <MemoryRouter>
                <PublicationPagePub2 publication={{ ...first, _id: 'pub-2' } as never} project={undefined} />
            </MemoryRouter>
        );

        expect(screen.getAllByText(/^Related [A-E]$/)).toHaveLength(3);
    });

    it('hides the publication readme when the current group has its own readme', () => {
        renderPage({ ...groupedPublication, readme: 'Publication readme' });
        expect(screen.queryByText('Publication Readme')).not.toBeInTheDocument();
    });

    it('shows the publication readme when the current group has no readme', () => {
        renderPage({ ...publication, readme: 'Publication readme', groups: [{ name: 'Only group' }] });
        expect(screen.getByText('Publication Readme')).toBeInTheDocument();
    });
});

it('says when the publication has no groups', () => {
    const notice = 'No groups have been added to this publication yet.';
    const { unmount } = renderPage();
    expect(screen.getByText(notice)).toBeInTheDocument();
    unmount();
    renderPage(groupedPublication);
    expect(screen.queryByText(notice)).not.toBeInTheDocument();
});
