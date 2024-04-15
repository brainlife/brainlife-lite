import { mockPipelines } from './useGetPipelines';

function useGetPipelineById(pipelineId: string | undefined) {
    if (!pipelineId) return;
    return mockPipelines.pipelines.find((pipeline) => pipeline._id === pipelineId);
}

export default useGetPipelineById;
