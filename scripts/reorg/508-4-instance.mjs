#!/usr/bin/env node
import { moveFiles } from './moveFiles.mjs';

moveFiles({
    'src/domains/instance': [
        'Instance.model',
        'instanceQueries',
        'instance.helpers',
        'useCreateInstance',
        'useDeleteInstance',
        'useUpdateInstanceById',
        'useGetOrCreateAnalysisInstance',
        'useGetAnalysisTasksByInstanceId',
        'useCreateAnalysisTaskById',
        'useCreateProcess',
    ],
});
