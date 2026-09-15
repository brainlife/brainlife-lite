import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ReactNode, useState } from 'react';
import { IDandiAsset } from '@/models/Dandi.model';
import DANDITableActions from './DANDITableActions';

const register = vi.hoisted(() => vi.fn());
vi.mock('@/hooks/useRegisterVirtualDatasets', () => ({
    useRegisterVirtualDatasets: () => ({ mutateAsync: register, isPending: false }),
}));
vi.mock('./DANDIDownloadDialog', () => ({ default: () => null }));
vi.mock('notistack', () => ({ enqueueSnackbar: vi.fn() }));
vi.mock('@/components/CopyDatasetsToProjectButton', () => ({
    default: function ProjectPicker({
        children,
        disabled,
        renderSummary,
        onCopyToProject,
    }: {
        children: ReactNode;
        disabled: boolean;
        renderSummary?: (options: { onClose: () => void; pending: boolean }) => ReactNode;
        onCopyToProject: (input: { projectToCopyTo: string }) => Promise<void>;
    }) {
        const [open, setOpen] = useState(false);
        return (
            <>
                <button disabled={disabled} onClick={() => setOpen(true)}>
                    {children}
                </button>
                {open && (
                    <div>
                        {renderSummary?.({ onClose: () => setOpen(false), pending: false })}
                        <button onClick={() => onCopyToProject({ projectToCopyTo: 'project' })}>Confirm project</button>
                    </div>
                )}
            </>
        );
    },
}));

const prefix = 'derivatives/micr/sub-MR271/sub-MR271_stain-NEFH_seg-GM_desc-';
const asset = (asset_id: string, path: string) => ({ asset_id, path }) as IDandiAsset;
const raw = asset('raw', `${prefix}raw_SPIM.nii.gz`);
const gt = asset('gt', `${prefix}gt_SPIM.nii.gz`);
function renderActions(assets: IDandiAsset[], identifier = '000724') {
    return render(
        <DANDITableActions
            identifier={identifier}
            version="draft"
            selectedAssets={assets}
            selectedAssetIds={assets.map((item) => item.asset_id)}
        />
    );
}

describe('DANDI automatic mapping flow', () => {
    beforeEach(() => register.mockReset().mockResolvedValue({ created: [{}, {}], existing: [] }));

    it('adds reviewed images and masks directly through the project picker with read-only mapping labels', async () => {
        renderActions([raw, gt]);
        fireEvent.click(screen.getByRole('button', { name: 'Add 2 to project' }));
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
        expect(screen.getByText('1 × neuro/microscopy/nifti')).toBeInTheDocument();
        expect(screen.getByText('1 × neuro/mask')).toBeInTheDocument();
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

    it('asks only for ambiguous files while retaining recognized mappings in a mixed selection', async () => {
        renderActions([raw, asset('unknown', 'sample.nii.gz')]);
        fireEvent.click(screen.getByRole('button', { name: 'Add 2 to project' }));
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        expect(screen.getAllByRole('combobox')).toHaveLength(1);
        expect(screen.getByRole('button', { name: 'Add 2 to project', hidden: false })).toBeDisabled();
        fireEvent.mouseDown(screen.getByRole('combobox'));
        fireEvent.click(screen.getByRole('option', { name: 'neuro/mask' }));
        fireEvent.click(screen.getByRole('button', { name: 'Add 2 to project' }));
        fireEvent.click(screen.getByRole('button', { name: 'Confirm project' }));
        await waitFor(() =>
            expect(register).toHaveBeenCalledWith(
                expect.objectContaining({
                    assetDatatypes: { raw: '6aa9af7fdeee1367b4399845', unknown: '5a281aee2c214c9ba83ce620' },
                })
            )
        );
    });

    it('allows an explicit override from the confirmation summary', async () => {
        renderActions([raw]);
        fireEvent.click(screen.getByRole('button', { name: 'Add 1 to project' }));
        fireEvent.click(screen.getByRole('button', { name: 'Change datatypes' }));
        expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: /^Change datatype for/ }));
        fireEvent.mouseDown(screen.getByRole('combobox'));
        fireEvent.click(screen.getByRole('option', { name: 'neuro/mask' }));
        fireEvent.click(screen.getByRole('button', { name: 'Add 1 to project' }));
        fireEvent.click(screen.getByRole('button', { name: 'Confirm project' }));
        await waitFor(() =>
            expect(register).toHaveBeenCalledWith(
                expect.objectContaining({
                    assetDatatypes: { raw: '5a281aee2c214c9ba83ce620' },
                })
            )
        );
    });
});
