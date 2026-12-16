#!/usr/bin/env node
import { moveFiles } from './moveFiles.mjs';

moveFiles({
    'src/domains/publication': [
        'Publication.model',
        'publicationQueries',
        'useCreatePublication',
        'useUpdatePublicationById',
    ],
    'src/domains/resource': [
        'Resource.model',
        'resourceQueries',
        'useCreateResource',
        'useUpdateResource',
        'useDeleteResource',
        'useTestResource',
    ],
    'src/domains/collection': [
        'Collection.model',
        'useGetDataladCollectionById',
        'useGetDataladCollectionVersions',
        'useGetDataladCollections',
        'useGetDatasetsForCollection',
        'useCopyCollectionToProject',
    ],
    'src/domains/citation': ['citationQueries'],
});
