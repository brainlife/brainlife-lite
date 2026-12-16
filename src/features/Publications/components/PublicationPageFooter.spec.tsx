import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PublicationPageFooter from './PublicationPageFooter';

const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }));
vi.mock('react-router-dom', async (importOriginal) => ({
    ...(await importOriginal<typeof import('react-router-dom')>()),
    useNavigate: () => navigate,
}));
vi.mock('@/ui/Markdown/Markdown', () => ({ default: ({ markdown }: { markdown: string }) => <p>{markdown}</p> }));
vi.mock('@/ui/DisplayLicenseInfo/DisplayLicenseInfo', () => ({
    default: ({ licenseId }: { licenseId: string }) => <span>license:{licenseId}</span>,
}));

function renderFooter(props: { publication?: object; project?: unknown; hasGroupReadme?: boolean } = {}) {
    return render(
        <MemoryRouter>
            <PublicationPageFooter
                publication={(props.publication ?? {}) as never}
                project={props.project as never}
                apaCitation=""
                hasGroupReadme={props.hasGroupReadme ?? false}
                onCopyCitation={vi.fn()}
            />
        </MemoryRouter>
    );
}

const papers = [
    { _id: 'p1', title: 'Paper one', citationCount: 1 },
    { _id: 'p2', title: 'Paper two', citationCount: 50 },
    { _id: 'p3', title: 'Paper three', citationCount: 10 },
    { _id: 'p4', title: 'Paper four', citationCount: 5 },
    { _id: 'p5', title: 'Paper five' },
];

describe('PublicationPageFooter', () => {
    beforeEach(() => navigate.mockReset());

    it('shows the three most cited related papers and reveals the rest on Show More', () => {
        renderFooter({ publication: { relatedPapers: papers } });

        const titles = () => screen.getAllByText(/^Paper /).map((node) => node.textContent);
        expect(titles()).toEqual(['Paper two', 'Paper three', 'Paper four']);

        fireEvent.click(screen.getByRole('button', { name: 'Show More Related Articles' }));

        expect(titles()).toEqual(['Paper two', 'Paper three', 'Paper four', 'Paper one', 'Paper five']);
        expect(screen.queryByRole('button', { name: 'Show More Related Articles' })).not.toBeInTheDocument();
    });

    it('has no Show More button when there are exactly three related papers', () => {
        renderFooter({ publication: { relatedPapers: papers.slice(0, 3) } });

        expect(screen.getAllByText(/^Paper /)).toHaveLength(3);
        expect(screen.queryByRole('button', { name: 'Show More Related Articles' })).not.toBeInTheDocument();
    });

    it('links a related paper to its DOI and omits the link without one', () => {
        renderFooter({
            publication: { relatedPapers: [{ _id: 'a', title: 'With', doi: '10.1/x', citationCount: 2 }, papers[0]] },
        });

        expect(screen.getByRole('link', { name: 'DOI: 10.1/x' })).toHaveAttribute('href', 'https://doi.org/10.1/x');
        expect(screen.getAllByRole('link')).toHaveLength(1);
    });

    it('lists the project data sources', () => {
        renderFooter({
            project: {
                _id: 'pr',
                name: 'P',
                importedDLDatasets: [{ path: 'ds/one', dataset_description: { Name: 'Set one' } }],
            },
        });

        expect(screen.getByText('Data Sources')).toBeInTheDocument();
        expect(screen.getByText('ds/one')).toBeInTheDocument();
        expect(screen.getByText('Set one')).toBeInTheDocument();
    });

    it('shows no data sources when the project is empty of them or is a plain string', () => {
        renderFooter({ project: { _id: 'pr', name: 'P', importedDLDatasets: [] } });
        expect(screen.queryByText('Data Sources')).not.toBeInTheDocument();
    });

    it('shows no data sources when the project is a string id', () => {
        renderFooter({ project: 'abc123' });
        expect(screen.queryByText('Data Sources')).not.toBeInTheDocument();
    });

    it('shows the publication readme only when the group has no readme of its own', () => {
        const publication = { readme: 'Publication readme text' };
        const { unmount } = renderFooter({ publication, hasGroupReadme: true });
        expect(screen.queryByText('Publication Readme')).not.toBeInTheDocument();
        expect(screen.queryByText('Publication readme text')).not.toBeInTheDocument();
        unmount();

        renderFooter({ publication, hasGroupReadme: false });
        expect(screen.getByText('Publication Readme')).toBeInTheDocument();
        expect(screen.getByText('Publication readme text')).toBeInTheDocument();
    });

    it('shows the license only when the publication has one', () => {
        const { unmount } = renderFooter({ publication: { license: 'cc-by' } });
        expect(screen.getByText('license:cc-by')).toBeInTheDocument();
        unmount();

        renderFooter({ publication: {} });
        expect(screen.queryByText('License')).not.toBeInTheDocument();
    });

    it('opens the project on click, Enter and Space, and ignores other keys', () => {
        renderFooter({ project: { _id: 'proj-9', name: 'My project', desc: 'About it' } });
        const card = screen.getByRole('button', { name: /My project/ });
        expect(screen.getByText('About it')).toBeInTheDocument();

        fireEvent.click(card);
        expect(navigate).toHaveBeenLastCalledWith('/projects/proj-9');

        navigate.mockClear();
        fireEvent.keyDown(card, { key: 'Enter' });
        fireEvent.keyDown(card, { key: ' ' });
        expect(navigate).toHaveBeenCalledTimes(2);
        expect(navigate).toHaveBeenLastCalledWith('/projects/proj-9');

        navigate.mockClear();
        fireEvent.keyDown(card, { key: 'a' });
        expect(navigate).not.toHaveBeenCalled();
    });

    it('shows no project card without a project', () => {
        renderFooter();
        expect(screen.queryByText('Project')).not.toBeInTheDocument();
    });
});
