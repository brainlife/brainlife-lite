import axiosInstance from '@/axios.config';
import { IProjectPipelineRule } from '@/models/Pipeline.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { IApp } from '@/models/App.model';

export const modifyIncomingFreesurferConfig = (rule: IProjectPipelineRule) => {
    const ruleApp = rule.app as IApp;
    if (ruleApp._id === '62fa925519b13f0a0edd5c7c' || ruleApp._id === '5fe1056057aacd480f2f8e48') {
        ruleApp.outputs.forEach((output) => {
            if (rule.config?.thalamicnuclei) {
                output.datatype_tags = [...(output.datatype_tags || []), 'thalamic_nuclei'];
            }
            if (rule.config?.hippocampal) {
                output.datatype_tags = [...(output.datatype_tags || []), 'hippocampal'];
            }
        });
    }
    return rule;
};

function useGetRulesForProject(projectId?: string) {
    return useQuery<IProjectPipelineRule[], AxiosError, IProjectPipelineRule[], [string, string | undefined]>({
        queryKey: ['rules', projectId],
        queryFn: async () => {
            const res = await axiosInstance.get<{ count: number; rules: IProjectPipelineRule[] }>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}rule`,
                {
                    params: {
                        find: JSON.stringify({
                            project: projectId,
                        }),
                        populate: 'app',
                        sort: 'create_date',
                        limit: 1000,
                    },
                }
            );

            const rules = [...res.data.rules];
            rules.map((rule) => ({
                ...modifyIncomingFreesurferConfig(rule),
            }));
            console.log({ rules });
            return rules;
        },
        enabled: !!projectId,
    });
}

export default useGetRulesForProject;
