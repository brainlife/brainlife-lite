import { IInstance } from '@/models/Instance.model';

export function isPipeline(instance: IInstance) {
    return instance.config?.rule_subject !== undefined;
}
