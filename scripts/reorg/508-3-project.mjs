#!/usr/bin/env node
import { moveFiles } from './moveFiles.mjs';

moveFiles({
    'src/domains/project': [
        'Project.model',
        'projectQueries',
        'Project.helpers',
        'useCreateProject',
        'useUpdateProjectById',
        'useDeleteProjectById',
        'useProjectPrivileges',
        'useGetParticipantsByProjectId',
        'useGetSubjectsForProject',
        'useGetCommentsByProjectId',
    ],
});
