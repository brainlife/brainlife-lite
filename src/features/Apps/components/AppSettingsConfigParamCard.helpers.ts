import { IAppEditConfigParam } from '@/features/Apps/AppSettings.types';

export function configParamHasDefault(param: IAppEditConfigParam): boolean {
    const { type, default: defaultValue } = param;

    if (type === 'number') {
        return typeof defaultValue === 'number' && Number.isFinite(defaultValue);
    }

    if (type === 'boolean') {
        return typeof defaultValue === 'boolean';
    }

    return defaultValue !== '' && defaultValue !== null && defaultValue !== undefined;
}

export function applyConfigParamDisableResets(
    param: IAppEditConfigParam,
    updates: Partial<IAppEditConfigParam>
): Partial<IAppEditConfigParam> {
    const nextParam = { ...param, ...updates };
    const update = { ...updates };
    const hasDefault = configParamHasDefault(nextParam);

    if (!hasDefault && nextParam.type !== 'boolean') {
        update.readonly = false;
    }

    if (nextParam.type === 'string' || nextParam.type === 'number' || nextParam.type === 'enum') {
        const canUseAdvanced = hasDefault || !!nextParam.optional;
        if (!canUseAdvanced) {
            update.advanced = false;
        }
    }

    return update;
}
