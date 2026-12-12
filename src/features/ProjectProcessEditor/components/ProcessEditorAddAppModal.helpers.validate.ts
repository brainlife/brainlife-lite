import type { IConfigureAppConfig } from '@/domains/app/ModalFormControlComponent';
import { ProcessEditorAddAppFieldErrors, ProcessEditorAddAppInputConfig } from './ProcessEditorAddAppModal.types';

export function validateConfigureSettings(appConfig: IConfigureAppConfig[]): ProcessEditorAddAppFieldErrors {
    const errors: ProcessEditorAddAppFieldErrors = {};

    errors.appConfig = appConfig.map(({ config, value }) => {
        if (config.optional || config.type === 'input') return undefined;
        const hasNoValue = value === undefined || value === null || value === '';
        if (
            (config.type === 'boolean' ||
                config.type === 'number' ||
                config.type === 'string' ||
                config.type === 'enum') &&
            hasNoValue
        ) {
            return 'This is required';
        }
        return undefined;
    });
    if (errors.appConfig.every((error) => error === undefined)) delete errors.appConfig;

    return errors;
}

export function validateSelectInputs(inputsConfig: ProcessEditorAddAppInputConfig[]): ProcessEditorAddAppFieldErrors {
    const errors: ProcessEditorAddAppFieldErrors = {};

    errors.inputsConfig = inputsConfig.map(({ input, selectedData }) => {
        if (!input.optional && selectedData.length === 0) return 'This is required';
        return undefined;
    });
    if (errors.inputsConfig.every((error) => error === undefined)) delete errors.inputsConfig;

    return errors;
}
