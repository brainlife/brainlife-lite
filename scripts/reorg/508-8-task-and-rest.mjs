#!/usr/bin/env node
import { moveFiles } from './moveFiles.mjs';

moveFiles({
    'src/domains/task': [
        'taskQueries',
        'Task.helpers',
        'effectiveTaskConfig',
        'useCreateTask',
        'useUpdateTaskById',
        'useDeleteTaskById',
        'useRerunTask',
        'useStopTask',
        'useGetTasks',
        'useGetTasksImperative',
        'useGetTaskEvents',
        'useShowTaskActions',
        'useTaskStatusColor',
        'Product.model',
        'useGetProductByTaskId',
    ],
    'src/domains/user': ['userQueries', 'useUpdateUserProfile'],
    'src/domains/dandi': ['Dandi.model', 'dandiQueries'],
    'src/domains/bossDB': ['BossDB.model', 'bossDBQueries'],
    'src/domains/ember': ['emberQueries'],
    'src/domains/openNeuro': ['openNeuroQueries', 'publicDatasetCatalogQueries'],
    'src/domains/validation': ['ValidationImageReview.model', 'validationImageQueries', 'validationEngineUpload'],
    'src/domains/dashboard': ['dashboardQueries'],
    'src/domains/assistant': ['assistantQueries'],
});
