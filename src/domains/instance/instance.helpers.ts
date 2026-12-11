import { IInstance } from './Instance.model';

export function isAutomation(instance: IInstance) {
    return instance.config?.rule_subject !== undefined;
}
