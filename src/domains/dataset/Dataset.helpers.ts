import { IDataset } from './Dataset.model';
import { isValidatorService } from '@/domains/task/Task.helpers';

export const getDatasetValidatorTaskId = (dataset: IDataset) => {
    if (isValidatorService(dataset.prov?.task?.service || '')) {
        return dataset.prov?.task_id;
    } else {
        return ''; // no validator
    }
};

// retrieves the original task that generated this dataset
export const getDatasetAppTaskId = (dataset: IDataset | undefined) => {
    if (!dataset) return '';

    if (isValidatorService(dataset?.prov?.task?.service || '')) {
        return dataset?.prov?.task?.follow_task_id;
    } else {
        // we assume the dataset is being archived directly from the app task
        return dataset?.prov?.task_id;
    }
};
