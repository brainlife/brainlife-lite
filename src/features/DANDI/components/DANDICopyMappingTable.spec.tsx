import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { IDandiAsset } from '@/domains/dandi/Dandi.model';
import DANDICopyMappingTable from './DANDICopyMappingTable';

const asset = (asset_id: string, path: string) => ({ asset_id, path }) as IDandiAsset;
const prefix = 'derivatives/micr/sub-MR271/sub-MR271_stain-NEFH_seg-GM_desc-';

describe('DANDI copy mapping table', () => {
    beforeEach(() => {
        vi.stubGlobal(
            'ResizeObserver',
            class {
                observe() {}
                unobserve() {}
                disconnect() {}
            }
        );
    });

    it('groups selected files by subject and session', () => {
        render(
            <DANDICopyMappingTable
                identifier="000724"
                assets={[
                    asset('a', 'sub-01/ses-01/sub-01_ses-01_desc-a.nii.gz'),
                    asset('b', 'sub-01/ses-01/sub-01_ses-01_desc-b.nii.gz'),
                    asset('c', 'sub-02/sub-02_T1w.nii.gz'),
                ]}
                mappings={{}}
                onMappingsChange={vi.fn()}
            />
        );

        expect(screen.getAllByRole('columnheader').map((header) => header.textContent)).toEqual([
            'Subject / Session',
            '',
            'Datatype',
            'Asset',
        ]);
        expect(screen.getByText('01 / 01').closest('td')).toHaveAttribute('rowspan', '2');
        expect(screen.getByText('02').closest('td')).toHaveAttribute('rowspan', '1');
        expect(screen.getAllByText('unassigned')).toHaveLength(3);
    });

    it('hides recognized files and keeps a row after a datatype is assigned', () => {
        const onMappingsChange = vi.fn();
        const assets = [
            asset('raw', `${prefix}raw_SPIM.nii.gz`),
            asset('unknown', 'sample.nii.gz'),
            asset('nwb', 'sub-01/ses-01/recording.nwb'),
        ];
        const { rerender } = render(
            <DANDICopyMappingTable
                identifier="000724"
                assets={assets}
                mappings={{ raw: '6aa9af7fdeee1367b4399845' }}
                onMappingsChange={onMappingsChange}
            />
        );

        expect(screen.queryByText('sub-MR271_stain-NEFH_seg-GM_desc-raw_SPIM.nii.gz')).not.toBeInTheDocument();
        expect(screen.queryByText('recording.nwb')).not.toBeInTheDocument();
        expect(screen.getByText('sample.nii.gz')).toBeInTheDocument();
        expect(screen.getByText('unassigned')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('checkbox', { name: 'Select sample.nii.gz' }));
        fireEvent.click(screen.getByRole('button', { name: /Assign datatype/ }));
        fireEvent.click(screen.getByRole('menuitem', { name: 'mask' }));
        expect(onMappingsChange).toHaveBeenCalledWith({
            raw: '6aa9af7fdeee1367b4399845',
            unknown: '5a281aee2c214c9ba83ce620',
        });

        rerender(
            <DANDICopyMappingTable
                identifier="000724"
                assets={assets}
                mappings={{ raw: '6aa9af7fdeee1367b4399845', unknown: '5a281aee2c214c9ba83ce620' }}
                onMappingsChange={onMappingsChange}
            />
        );
        expect(screen.getByText('sample.nii.gz')).toBeInTheDocument();
        expect(screen.queryByText('unassigned')).not.toBeInTheDocument();
    });
});
