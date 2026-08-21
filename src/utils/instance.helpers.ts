import { IInstance } from '@/models/Instance.model';

export function isAutomation(instance: IInstance) {
    return instance.config?.rule_subject !== undefined;
}
