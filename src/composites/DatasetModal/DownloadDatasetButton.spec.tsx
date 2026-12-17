import { IDataset } from '@/domains/dataset/Dataset.model';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import DownloadDatasetButton from './DownloadDatasetButton';

const dataset: IDataset = {
    _id: 'ds1',
    storage: 'wrangler',
    size: 2048,
    prov: { task_id: 't1', task: { service: 'brainlife/app-dtiinit', commit_id: 'abc123' } },
};

describe('DownloadDatasetButton', () => {
    let clicked: { href: string; target: string }[];

    beforeEach(() => {
        clicked = [];
        vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://api.test/warehouse/');
        vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
            clicked.push({ href: this.href, target: this.target });
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllEnvs();
    });

    function renderMenu(menuDataset: IDataset = dataset, signedIn = true) {
        const onMenuClose = vi.fn();
        render(
            <DownloadDatasetButton
                hideTrigger
                menuAnchorEl={document.body}
                onMenuClose={onMenuClose}
                dataset={menuDataset}
                jwt={signedIn ? 'token' : undefined}
            />
        );
        return onMenuClose;
    }

    it('downloads the dataset archive and closes the menu', () => {
        const onMenuClose = renderMenu();
        fireEvent.click(screen.getByRole('menuitem', { name: /This Dataset/ }));
        expect(clicked).toEqual([{ href: 'https://api.test/warehouse/dataset/download/ds1?at=token', target: '' }]);
        expect(onMenuClose).toHaveBeenCalled();
    });

    it('opens provenance.json in a new tab', () => {
        renderMenu();
        fireEvent.click(screen.getByRole('menuitem', { name: /provenance\.json/ }));
        expect(clicked).toEqual([{ href: 'https://api.test/warehouse/dataset/prov/ds1', target: '_blank' }]);
    });

    it('downloads reproduce.sh and the App code', () => {
        renderMenu();
        fireEvent.click(screen.getByRole('menuitem', { name: /reproduce\.sh/ }));
        fireEvent.click(screen.getByRole('menuitem', { name: /App Code/ }));
        expect(clicked.map(({ href }) => href)).toEqual([
            'https://api.test/warehouse/dataset/provscript/ds1',
            'https://github.com/brainlife/app-dtiinit/archive/abc123.zip',
        ]);
    });

    it('disables the dataset item when signed out', () => {
        renderMenu(dataset, false);
        expect(screen.getByRole('menuitem', { name: /This Dataset/ })).toHaveAttribute('aria-disabled', 'true');
    });

    it('hides the provenance items when the dataset has no provenance', () => {
        renderMenu({ _id: 'ds1', storage: 'wrangler' });
        expect(screen.queryByRole('menuitem', { name: /provenance\.json/ })).toBeNull();
        expect(screen.queryByRole('menuitem', { name: /App Code/ })).toBeNull();
    });
});
