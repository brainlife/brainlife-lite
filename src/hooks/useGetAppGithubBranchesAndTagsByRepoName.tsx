import axiosInstance from '@/axios.config';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

interface IBranch {
    commit?: {
        sha?: string;
        url?: string;
    };
    name?: string;
    protected?: boolean;
}

function useGetAppGithubBranchesAndTagsByRepoName(repoName: string | undefined) {
    return useQuery<
        { branches: IBranch[]; tags: any[] },
        AxiosError,
        { branches: IBranch[]; tags: any[] },
        [string, string | undefined]
    >({
        queryKey: ['branchesAndTags', repoName],
        queryFn: async () => {
            const response = await axiosInstance.get<{ branches: IBranch[]; tags: any[] }>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}app/info/${repoName}`
            );
            return response.data ?? null;
        },
    });
}

export default useGetAppGithubBranchesAndTagsByRepoName;
