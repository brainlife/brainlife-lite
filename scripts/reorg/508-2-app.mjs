#!/usr/bin/env node
import { moveFiles } from './moveFiles.mjs';

moveFiles({
    'src/domains/app': [
        'App.model',
        'appQueries',
        'useCreateApp',
        'useUpdateAppById',
        'useDeleteAppById',
        'useGetAppByIdImperative',
    ],
});
