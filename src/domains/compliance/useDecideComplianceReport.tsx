import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import axiosInstance from '@/app/axios.config';
import { IComplianceReportRow } from './complianceQueries';

interface IDecideComplianceReport {
    reportId: string;
    status: 'accepted' | 'rejected';
    note: string;
}

function useDecideComplianceReport(projectId: string) {
    const queryClient = useQueryClient();
    return useMutation<IComplianceReportRow, AxiosError, IDecideComplianceReport>({
        mutationFn: async ({ reportId, status, note }) => {
            const res = await axiosInstance.put<IComplianceReportRow>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}compliance/${encodeURIComponent(reportId)}`,
                { status, note }
            );
            return res.data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['compliance', projectId] }),
    });
}

export default useDecideComplianceReport;
