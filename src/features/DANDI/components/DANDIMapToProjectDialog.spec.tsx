import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { IDandiAsset } from '@/models/Dandi.model';
import DANDIMapToProjectDialog from './DANDIMapToProjectDialog';

vi.mock('@/components/CopyDatasetsToProjectButton', () => ({
    default: ({
        disabled,
        onCopyToProject,
    }: {
        disabled: boolean;
        onCopyToProject: (input: { projectToCopyTo: string }) => Promise<void>;
    }) => (
        <button disabled={disabled} onClick={() => onCopyToProject({ projectToCopyTo: 'project' })}>
            Choose project
        </button>
    ),
}));

const asset = (asset_id: string, path: string) => ({ asset_id, path }) as IDandiAsset;

describe('DANDI selected-file mapping dialog', () => {
    it('suggests image and mask types and submits both to the chosen project', async () => {
        const onRegister = vi.fn().mockResolvedValue(undefined);
        const onClose = vi.fn();
        const prefix = 'derivatives/micr/sub-MR271/sub-MR271_stain-NEFH_seg-GM_desc-';
        render(
            <DANDIMapToProjectDialog
                identifier="000724"
                pending={false}
                onRegister={onRegister}
                onClose={onClose}
                assets={[asset('raw', `${prefix}raw_SPIM.nii.gz`), asset('gt', `${prefix}gt_SPIM.nii.gz`)]}
            />
        );
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        expect(screen.getByText('neuro/microscopy/nifti')).toBeInTheDocument();
        expect(screen.getByText('neuro/mask')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Choose project' }));
        await waitFor(() =>
            expect(onRegister).toHaveBeenCalledWith('project', {
                raw: '6aa9af7fdeee1367b4399845',
                gt: '5a281aee2c214c9ba83ce620',
            })
        );
        expect(onClose).toHaveBeenCalledOnce();
    });

    it('requires a mapping for an unknown image without requiring it before selection', () => {
        render(
            <DANDIMapToProjectDialog
                identifier="000999"
                pending={false}
                onRegister={vi.fn()}
                onClose={vi.fn()}
                assets={[asset('image', 'sample.nii.gz')]}
            />
        );
        expect(screen.getByRole('button', { name: 'Choose project' })).toBeDisabled();
        fireEvent.mouseDown(screen.getByRole('combobox'));
        fireEvent.click(screen.getByRole('option', { name: 'neuro/mask' }));
        expect(screen.getByRole('button', { name: 'Choose project' })).toBeEnabled();
    });
});
