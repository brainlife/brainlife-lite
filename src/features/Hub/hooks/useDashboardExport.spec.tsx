import { act, render } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { DashboardExportProvider } from '../contexts/DashboardExportContext';
import { useDashboardExport, useDashboardSheet } from './useDashboardExport';

function Panel({ name, value }: { name: string; value: number }) {
    useDashboardSheet(name, ['value'], () => [[value]]);
    return null;
}

describe('useDashboardSheet', () => {
    it('collects sheets in page order with the latest rows', () => {
        let collect: () => unknown = () => undefined;
        function Collector() {
            collect = useDashboardExport().collectSheets;
            return null;
        }
        let setFirst: (value: number) => void = () => undefined;
        function First() {
            const [value, setValue] = useState(1);
            setFirst = setValue;
            return <Panel name="First" value={value} />;
        }

        render(
            <DashboardExportProvider>
                <First />
                <Panel name="Second" value={2} />
                <Collector />
            </DashboardExportProvider>
        );
        expect(collect()).toEqual([
            { name: 'First', header: ['value'], rows: [[1]] },
            { name: 'Second', header: ['value'], rows: [[2]] },
        ]);

        // a re-render with new data keeps the sheet in place
        act(() => setFirst(10));
        expect(collect()).toEqual([
            { name: 'First', header: ['value'], rows: [[10]] },
            { name: 'Second', header: ['value'], rows: [[2]] },
        ]);
    });
});
