import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ReactNode } from 'react';
import { IDandiAsset } from '@/domains/dandi/Dandi.model';
import { IProject } from '@/domains/project/Project.model';
import DANDITableActions from './DANDITableActions';

const register = vi.hoisted(() => vi.fn());
vi.mock('@/app/AuthContext', () => ({
    useAuth: () => ({ auth: { jwt: 'token', payload: { sub: 'user-1' } }, refreshJwt: vi.fn() }),
}));
vi.mock('@/domains/dataset/useRegisterVirtualDatasets', () => ({
    useRegisterVirtualDatasets: () => ({ mutateAsync: register, isPending: false }),
}));
vi.mock('./DANDIDownloadDialog', () => ({ default: () => null }));
vi.mock('notistack', () => ({ enqueueSnackbar: vi.fn() }));
vi.mock('@/domains/project/useCreateProject', () => ({
    default: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
    return { ...actual, useNavigate: () => vi.fn() };
});
vi.mock('@/domains/project/CopyToProjectForm', () => ({
    default: ({
        title,
        actions,
        onCopyToExistingProject,
    }: {
        title?: ReactNode;
        actions?: ReactNode | ((props: { canSubmit: boolean; onSubmit: () => Promise<void> }) => ReactNode);
        onCopyToExistingProject: (project: IProject) => Promise<void>;
    }) => (
        <div>
            {title}
            {typeof actions === 'function'
                ? actions({
                      canSubmit: true,
                      onSubmit: () => onCopyToExistingProject({ _id: 'project' } as IProject),
                  })
                : actions}
            <button
                type="button"
                onClick={() => {
                    void onCopyToExistingProject({ _id: 'project' } as IProject);
                }}
            >
                Confirm project
            </button>
        </div>
    ),
}));

const prefix = 'derivatives/micr/sub-MR271/sub-MR271_stain-NEFH_seg-GM_desc-';
const asset = (asset_id: string, path: string) => ({ asset_id, path }) as IDandiAsset;
const raw = asset('raw', `${prefix}raw_SPIM.nii.gz`);
const gt = asset('gt', `${prefix}gt_SPIM.nii.gz`);
function renderActions(assets: IDandiAsset[], identifier = '000724') {
    return render(<DANDITableActions identifier={identifier} version="draft" selectedAssets={assets} />);
}

describe('DANDI copy to project', () => {
    beforeEach(() => {
        register.mockReset().mockResolvedValue({ created: [{}, {}], existing: [] });
        vi.stubGlobal(
            'ResizeObserver',
            class {
                observe() {}
                unobserve() {}
                disconnect() {}
            }
        );
    });

    it('opens on the project step when every file already has a datatype', async () => {
        renderActions([raw, gt]);
        fireEvent.click(screen.getByRole('button', { name: 'Copy 2 to project' }));
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Confirm project' })).toBeInTheDocument();
        expect(register).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole('button', { name: 'Confirm project' }));
        await waitFor(() =>
            expect(register).toHaveBeenCalledWith(
                expect.objectContaining({
                    project: 'project',
                    assetIds: ['raw', 'gt'],
                    assetDatatypes: { raw: '6aa9af7fdeee1367b4399845', gt: '5a281aee2c214c9ba83ce620' },
                })
            )
        );
    });

    it('starts on datatype mapping when a file still needs a type', async () => {
        renderActions([raw, asset('unknown', 'sample.nii.gz')]);
        fireEvent.click(screen.getByRole('button', { name: 'Copy 2 to project' }));
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        expect(screen.queryByText('sub-MR271_stain-NEFH_seg-GM_desc-raw_SPIM.nii.gz')).not.toBeInTheDocument();
        expect(screen.getByText('unassigned')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
        expect(screen.getByRole('button', { name: /Assign datatype/ })).toBeDisabled();
        fireEvent.click(screen.getByRole('checkbox', { name: 'Select sample.nii.gz' }));
        fireEvent.click(screen.getByRole('button', { name: /Assign datatype/ }));
        fireEvent.click(screen.getByRole('menuitem', { name: 'mask' }));
        expect(screen.queryByText('unassigned')).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Next' }));
        expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
        expect(screen.getByText('Choose a project to copy this data to')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Confirm project' }));
        await waitFor(() =>
            expect(register).toHaveBeenCalledWith(
                expect.objectContaining({
                    assetDatatypes: { raw: '6aa9af7fdeee1367b4399845', unknown: '5a281aee2c214c9ba83ce620' },
                })
            )
        );
    });

    it('leaves the mapping table empty when every file already has a datatype', () => {
        renderActions([raw]);
        fireEvent.click(screen.getByRole('button', { name: 'Copy 1 to project' }));
        expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
        expect(screen.queryByText('unassigned')).not.toBeInTheDocument();
    });
});
