import { SheetValue } from '@/utils/xlsx.helpers';
import { useContext, useEffect, useRef } from 'react';
import { DashboardExportContext } from '../contexts/DashboardExportContext.defs';

export function useDashboardExport() {
    const context = useContext(DashboardExportContext);
    if (!context) throw new Error('useDashboardExport must be used within DashboardExportProvider');
    return context;
}

/** Adds this panel's table to the dashboard download. Rows are built only when the file is made. */
export function useDashboardSheet(name: string, header: string[], getRows: () => SheetValue[][]) {
    const { register } = useDashboardExport();
    // read the latest render's data at download time; re-registering would move the sheet to the end
    const latest = useRef({ header, getRows });
    latest.current = { header, getRows };

    useEffect(
        () => register(name, () => ({ header: latest.current.header, rows: latest.current.getRows() })),
        [name, register]
    );
}
