#!/usr/bin/env node
import { moveFiles } from './moveFiles.mjs';

moveFiles({
    'src/domains/dataset': [
        'Dataset.model',
        'datasetQueries',
        'Dataset.helpers',
        'useArchiveDataset',
        'useDeleteDatasets',
        'useUpdateDatasetById',
        'useCopyDatasetsToProject',
        'useGetDatasetProvenance',
        'useGetAllDatasetTagsInProject',
        'useStageData',
        'useRegisterVirtualDatasets',
        'useGetStagedTaskByDatasetIdImperative',
        'referenceDataset',
    ],
});
