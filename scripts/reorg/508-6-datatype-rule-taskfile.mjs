#!/usr/bin/env node
import { moveFiles } from './moveFiles.mjs';

moveFiles({
    'src/domains/datatype': [
        'datatypeQueries',
        'Datatype.helpers',
        'useCreateDatatype',
        'useUpdateDatatype',
        'useGetDataTypeById',
    ],
    'src/domains/rule': [
        'Pipeline.model',
        'ruleQueries',
        'Rule.utils',
        'useCreatePipelineRule',
        'useUpdateRuleById',
        'useDeleteRuleById',
        'useRemoveJobsFromRule',
        'useGetRuleLog',
        'useUpdateProjectPipelines',
        'useUpdateProjectPipelines.helpers',
    ],
    'src/domains/taskFile': [
        'TaskFilePreview.model',
        'taskFileQueries',
        'fileQueries',
        'useDownloadTaskFiles',
        'useGetTaskFilesByTaskIdImperative',
        'useTaskFileDownload',
        'useTaskFileList',
        'useTaskFilePreview',
    ],
    'src/domains/taskDiagnostic': ['TaskDiagnostics.model', 'taskDiagnosticQueries'],
    'src/domains/awsBatch': [
        'AwsBatch.model',
        'awsBatchQueries',
        'useAwsBatchLogs',
        'useAwsTaskLogTarget',
        'awsBatchOutput',
    ],
});
