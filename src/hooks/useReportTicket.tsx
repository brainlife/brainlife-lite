import { useMutation } from '@tanstack/react-query';
import axiosInstance from '@/axios.config';

export interface IReportTicket {
    ticket: string;
    path: string;
}

export const reportUrl = (path: string): string =>
    `${import.meta.env.VITE_WAREHOUSE_API_URL}${path.replace(/^\//, '')}`;

export function useReportTicket() {
    return useMutation({
        mutationFn: async ({ projectId, datasetId }: { projectId: string; datasetId: string }) => {
            const res = await axiosInstance.post<IReportTicket>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}dashboard/${projectId}/report/${datasetId}/ticket`
            );
            return res.data;
        },
    });
}
