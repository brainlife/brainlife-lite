import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import CompetitionReview from './CompetitionReview';
import { discoverSubmissions } from './discoverSubmissions';
vi.mock('./discoverSubmissions', () => ({ discoverSubmissions: vi.fn() }));
import { reviewConfigs } from './review';
import { stopReviewTask, waitForViewer } from '@/domains/task/viewerTask';
import { launchReview } from './launchReview';

vi.mock('@tanstack/react-query', () => ({
    useQuery: () => ({ data: { group_id: 42 } }),
    queryOptions: (options: unknown) => options,
}));
vi.mock('./launchReview', () => ({ launchReview: vi.fn() }));
vi.mock('@/domains/task/viewerTask', () => ({ stopReviewTask: vi.fn(), waitForViewer: vi.fn() }));
const projectId = 'c'.repeat(24);

function openPage() {
    return render(
        <MemoryRouter initialEntries={[`/projects/${projectId}/competition-review`]}>
            <Routes>
                <Route path="/projects/:projectId/competition-review" element={<CompetitionReview />} />
            </Routes>
        </MemoryRouter>
    );
}

beforeEach(() => {
    const image = { datasetId: 'a'.repeat(24), path: 'image.nii.gz' };
    reviewConfigs[projectId] = {
        title: 'Assessment review',
        references: { M: { DMRI: image, PSOCT: image }, V: { DMRI: image, PSOCT: image } },
        submissions: [{ id: 'a1', label: 'Team A / method 1', subjects: { M: { PSOCT_to_DMRI: image } } }],
    };
});
afterEach(() => {
    cleanup();
    delete reviewConfigs[projectId];
    vi.resetAllMocks();
});

describe('competition review page', () => {
    it('hides team identity in the page and viewer scene while retaining the correct download', async () => {
        reviewConfigs[projectId].blindReview = true;
        reviewConfigs[projectId].discoverSubmissions = true;
        const result = {
            path: 'Team_Secret_method_2/Subject_M/PSOCT_to_DMRI.nii.gz',
            url: 'https://brainlife.s3.us-east-2.amazonaws.com/competition/Team_Secret_method_2/Subject_M/PSOCT_to_DMRI.nii.gz',
        };
        reviewConfigs[projectId].references.M.DMRI = {
            path: 'Data/Subject_M/DMRI.nii.gz',
            url: 'https://brainlife.s3.us-east-2.amazonaws.com/competition/Data/Subject_M/DMRI.nii.gz',
        };
        vi.mocked(discoverSubmissions).mockResolvedValue([
            { id: 'Team_Secret_method_2', label: 'Team Secret / method 2', subjects: { M: { PSOCT_to_DMRI: result } } },
        ]);
        vi.mocked(launchReview).mockImplementation(async (options) => {
            options.onTask('viewer');
            throw new Error('Failed downloading Team_Secret_method_2');
        });
        const { container } = openPage();
        await screen.findByLabelText('Entry');
        expect(container.innerHTML).not.toMatch(/Secret|Team_|method 2/);
        expect(screen.queryByText('View FSLeyes command')).not.toBeInTheDocument();
        expect(screen.queryByRole('columnheader', { name: 'File' })).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Open review in FSLeyes' }));
        await screen.findByText('Unable to open FSLeyes. Stop this session before retrying.');
        expect(container.innerHTML).not.toMatch(/Secret|Team_|method 2/);
        const options = vi.mocked(launchReview).mock.calls[0][0];
        expect(options.title).toMatch(/^Entry [A-F0-9]{10}/);
        expect(JSON.stringify(options.scene)).not.toMatch(/Secret|Team_|method 2/);
        expect(options.result.url).toBe(result.url);
    });

    it('loads discovered teams instead of configured submissions', async () => {
        reviewConfigs[projectId].discoverSubmissions = true;
        vi.mocked(discoverSubmissions).mockResolvedValue([
            { id: 'Team_C_method_2', label: 'Team C / method 2', subjects: {} },
        ]);
        openPage();
        expect(screen.getByText('Discovering teams and methods…')).toBeInTheDocument();
        expect(await screen.findByText('Team C / method 2')).toBeInTheDocument();
        expect(screen.queryByText('Team A / method 1')).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Open review in FSLeyes' })).toBeDisabled();
    });
    it('retries discovery after a failure without falling back to the configured team', async () => {
        reviewConfigs[projectId].discoverSubmissions = true;
        vi.mocked(discoverSubmissions).mockRejectedValueOnce(new Error('Bucket unavailable')).mockResolvedValueOnce([]);
        openPage();
        expect(await screen.findByText('Bucket unavailable')).toBeInTheDocument();
        expect(screen.queryByText('Team A / method 1')).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Retry discovery' }));
        expect(await screen.findByText(/No competition results found/)).toBeInTheDocument();
    });
    it('retries the existing S3 viewer without submitting another task', async () => {
        const image = {
            path: 'Data/Subject_M/DMRI.nii.gz',
            url: 'https://brainlife.s3.us-east-2.amazonaws.com/competition/Data/Subject_M/DMRI.nii.gz',
        };
        reviewConfigs[projectId].references.M.DMRI = image;
        reviewConfigs[projectId].submissions[0].subjects.M!.PSOCT_to_DMRI = image;
        vi.mocked(launchReview).mockImplementation(async (options) => {
            options.onTask('viewer');
            throw new Error('Connection failed');
        });
        vi.mocked(waitForViewer).mockResolvedValue('https://worker.example/vnc');
        openPage();
        fireEvent.click(screen.getByRole('button', { name: 'Open review in FSLeyes' }));
        fireEvent.click(await screen.findByRole('button', { name: 'Retry connection' }));
        await waitFor(() =>
            expect(screen.getByTitle('Competition FSLeyes desktop')).toHaveAttribute(
                'src',
                'https://worker.example/vnc'
            )
        );
        expect(waitForViewer).toHaveBeenCalledWith('viewer', expect.any(AbortSignal), expect.any(Function));
        expect(launchReview).toHaveBeenCalledTimes(1);
    });
    it('does not launch anything for an unconfigured project', () => {
        delete reviewConfigs[projectId];
        openPage();
        expect(screen.getByText('Competition review is not configured for this project.')).toBeInTheDocument();
        expect(launchReview).not.toHaveBeenCalled();
    });

    it('disables missing results rather than using a different image', () => {
        openPage();
        fireEvent.mouseDown(screen.getByLabelText('Subject'));
        fireEvent.click(screen.getByRole('option', { name: 'Subject V' }));
        expect(screen.getByText('This submission does not have both images for this view.')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Open review in FSLeyes' })).toBeDisabled();
    });

    it('opens a separate desktop and stops it before allowing another selection', async () => {
        vi.mocked(launchReview).mockImplementation(async (options) => {
            options.onTask('viewer');
            return { taskId: 'viewer', url: 'https://worker.example/vnc' };
        });
        vi.mocked(stopReviewTask).mockResolvedValue(undefined);
        openPage();
        fireEvent.click(screen.getByRole('button', { name: 'Open review in FSLeyes' }));
        await waitFor(() =>
            expect(screen.getByTitle('Competition FSLeyes desktop')).toHaveAttribute(
                'src',
                'https://worker.example/vnc'
            )
        );
        expect(screen.getByRole('button', { name: 'Open review in FSLeyes' })).toBeDisabled();
        expect(launchReview).toHaveBeenCalledWith(
            expect.objectContaining({ groupId: 42, scene: expect.objectContaining({ mode: 'outline' }) })
        );
        fireEvent.click(screen.getByRole('button', { name: 'Stop session' }));
        await waitFor(() => expect(screen.queryByTitle('Competition FSLeyes desktop')).not.toBeInTheDocument());
        expect(stopReviewTask).toHaveBeenCalledWith('viewer');
        expect(screen.getByRole('button', { name: 'Open review in FSLeyes' })).toBeEnabled();
    });

    it('surfaces launch failures and keeps the task stoppable', async () => {
        vi.mocked(launchReview).mockImplementation(async (options) => {
            options.onTask('stage');
            throw new Error('Staging failed');
        });
        openPage();
        fireEvent.click(screen.getByRole('button', { name: 'Open review in FSLeyes' }));
        expect(await screen.findByText('Staging failed')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Stop session' })).toBeEnabled();
    });
});
