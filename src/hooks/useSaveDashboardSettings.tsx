import { useMutation } from '@tanstack/react-query';
import axiosInstance from '@/axios.config';
import type { IDashboardSettings } from './dashboardQueries';

export interface SaveDashboardSettingsVariables {
    projectId: string;
    settings: IDashboardSettings;
}

function useSaveDashboardSettings() {
    return useMutation({
        mutationFn: async ({ projectId, settings }: SaveDashboardSettingsVariables) => {
            const res = await axiosInstance.put<IDashboardSettings>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}dashboard/${projectId}/settings`,
                settings
            );
            return res.data;
        },
    });
}

export default useSaveDashboardSettings;
