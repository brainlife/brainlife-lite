import { PropsWithChildren, useCallback, useMemo, useRef } from 'react';
import { BuildSheet, DashboardExportContext } from './DashboardExportContext.defs';

/** Collects one sheet per dashboard panel so the page offers a single workbook download. */
export function DashboardExportProvider({ children }: PropsWithChildren) {
    // insertion order is mount order, which follows the page layout
    const builders = useRef(new Map<string, BuildSheet>());

    const register = useCallback((name: string, buildSheet: BuildSheet) => {
        builders.current.set(name, buildSheet);
        return () => {
            builders.current.delete(name);
        };
    }, []);

    const collectSheets = useCallback(
        () => [...builders.current].map(([name, buildSheet]) => ({ name, ...buildSheet() })),
        []
    );

    const value = useMemo(() => ({ register, collectSheets }), [register, collectSheets]);
    return <DashboardExportContext.Provider value={value}>{children}</DashboardExportContext.Provider>;
}
