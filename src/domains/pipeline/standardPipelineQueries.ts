import { queryOptions } from '@tanstack/react-query';
import axiosInstance from '@/app/axios.config';
import { retryUnlessRefused } from '@/lib/queryRetry';

/** One step of a standard pipeline: an App and its settings, copied into every project in scope. */
export interface IStandardStep {
    /** stable key that matches each project's copy to this step; absent on a step not saved yet */
    step?: string;
    name?: string | null;
    app: string;
    branch?: string;
    config?: Record<string, unknown>;
    input_tags?: Record<string, unknown>;
    output_tags?: Record<string, unknown>;
    extra_datatype_tags?: Record<string, unknown>;
    archive?: Record<string, unknown>;
    input_multicount?: Record<string, unknown>;
}

/** A lab's or center's standard pipeline: its robot user runs it in every project in scope. */
export interface IStandardPipeline {
    _id: string;
    name: string;
    description?: string;
    owner: { kind: 'organization'; id: string };
    version: number;
    /** false while the director has it paused */
    active: boolean;
    resource_id?: string;
    last_error?: string;
    rules: IStandardStep[];
}

const url = (path: string) => `${import.meta.env.VITE_WAREHOUSE_API_URL}${path}`;

export const standardPipelineQueries = {
    /** warehouse answers 401 to anyone but the directors, managers and members of projects in scope */
    list: (organizationId: string) =>
        queryOptions({
            queryKey: ['standardPipeline', 'list', organizationId],
            queryFn: async ({ signal }) => {
                const res = await axiosInstance.get<{ pipelines: IStandardPipeline[]; can_edit: boolean }>(
                    url('pipeline/standard'),
                    { signal, params: { organization: organizationId } }
                );
                return res.data;
            },
            enabled: !!organizationId,
            retry: retryUnlessRefused,
        }),
};

export const standardPipelineUrl = url;
