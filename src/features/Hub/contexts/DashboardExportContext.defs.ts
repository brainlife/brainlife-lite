import { Sheet } from '@/utils/xlsx.helpers';
import { createContext } from 'react';

export type BuildSheet = () => Omit<Sheet, 'name'>;

export interface DashboardExportContextValue {
    register: (name: string, buildSheet: BuildSheet) => () => void;
    collectSheets: () => Sheet[];
}

export const DashboardExportContext = createContext<DashboardExportContextValue | null>(null);
