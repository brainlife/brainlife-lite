import { EditFormCheckboxField, EditFormField } from '@/components/EditForm/EditFormField';
import SelectGithubBranch from '@/components/SelectGithubBranch';
import SelectPreferredResource from '@/components/SelectPreferredResource';
import { IApp, IAppConfig } from '@/models/App.model';
import { FormHelperText, MenuItem, TextField } from '@mui/material';
import { ChangeEvent } from 'react';

export interface IConfigureAppConfig {
    configKey: string;
    config: IAppConfig;
    value: string | boolean | number | undefined | null;
}

function ModalFormControlComponent({
    config,
    onUpdateAppConfig,
    errorMessage,
    selectedApp,
    isInvalid,
}: {
    config: IConfigureAppConfig;
    onUpdateAppConfig: (configKey: string, value: IConfigureAppConfig['value']) => void;
    isInvalid?: boolean;
    errorMessage?: string;
    selectedApp?: IApp;
}) {
    const { config: appConfig, configKey, value } = config;
    const isRequired = !appConfig.optional;
    const helperText = appConfig.desc || undefined;

    const handleUpdateBoolean = (checked: boolean) => {
        onUpdateAppConfig(configKey, checked);
    };

    const handleUpdateNumOrString = (event: ChangeEvent<HTMLInputElement>) => {
        onUpdateAppConfig(configKey, event.target.value);
    };

    const handleUpdateTextarea = (event: ChangeEvent<HTMLTextAreaElement>) => {
        onUpdateAppConfig(configKey, event.target.value);
    };

    const handleUpdateSelected = (resourceId: string) => {
        onUpdateAppConfig(configKey, resourceId);
    };

    const errorHelper =
        isInvalid && errorMessage ? (
            <FormHelperText error sx={{ mx: 0, mt: 0.5 }}>
                {errorMessage}
            </FormHelperText>
        ) : null;

    switch (appConfig.type) {
        case 'preferred-resource':
            return (
                <EditFormField label="Preferred Resource" helperText={helperText} showDivider>
                    <SelectPreferredResource
                        onSelectResource={handleUpdateSelected}
                        selectedResourceId={value as string}
                        appRepo={selectedApp?.github || ''}
                        hideLabel
                    />
                    {errorHelper}
                </EditFormField>
            );
        case 'github-branch':
            return (
                <EditFormField label="GitHub Branch" helperText={helperText} showDivider>
                    <SelectGithubBranch
                        onSelectGithubBranch={handleUpdateSelected}
                        selectedGithubBranch={value as string}
                        appRepo={selectedApp?.github || ''}
                        hideLabel
                    />
                    {errorHelper}
                </EditFormField>
            );
        case 'boolean':
            return (
                <EditFormField label={configKey} required={isRequired} helperText={helperText} showDivider>
                    <EditFormCheckboxField
                        label={value ? 'Enabled' : 'Disabled'}
                        checked={Boolean(value)}
                        onChange={handleUpdateBoolean}
                        disabled={appConfig.readonly}
                    />
                    {errorHelper}
                </EditFormField>
            );
        case 'enum':
            return (
                <EditFormField
                    label={configKey}
                    required={isRequired}
                    helperText={helperText}
                    disabled={appConfig.readonly}
                    showDivider
                >
                    <TextField
                        select
                        fullWidth
                        size="small"
                        sx={{ backgroundColor: 'background.paper' }}
                        value={(value as string) ?? ''}
                        error={isInvalid}
                        disabled={appConfig.readonly}
                        onChange={(event) => onUpdateAppConfig(configKey, event.target.value)}
                    >
                        {(appConfig.options || []).map(({ desc, label, value: optionValue }) => (
                            <MenuItem key={optionValue} value={optionValue}>
                                {label}
                                {desc ? ` - ${desc}` : ''}
                            </MenuItem>
                        ))}
                    </TextField>
                    {errorHelper}
                </EditFormField>
            );
        case 'number':
            return (
                <EditFormField
                    label={configKey}
                    required={isRequired}
                    helperText={helperText}
                    disabled={appConfig.readonly}
                    showDivider
                >
                    <TextField
                        fullWidth
                        type="number"
                        size="small"
                        sx={{ backgroundColor: 'background.paper' }}
                        value={value as number}
                        onChange={handleUpdateNumOrString}
                        error={isInvalid}
                        disabled={appConfig.readonly}
                        placeholder={appConfig.placeholder || 'numerical value'}
                        slotProps={{
                            htmlInput: {
                                min: appConfig.min,
                                max: appConfig.max,
                            },
                        }}
                    />
                    {errorHelper}
                </EditFormField>
            );
        case 'string':
        default:
            return (
                <EditFormField
                    label={configKey}
                    required={isRequired}
                    helperText={helperText}
                    disabled={appConfig.readonly}
                    showDivider
                >
                    {appConfig.multiline ? (
                        <TextField
                            fullWidth
                            multiline
                            minRows={3}
                            size="small"
                            value={(value as string) ?? ''}
                            onChange={handleUpdateTextarea}
                            error={isInvalid}
                            disabled={appConfig.readonly}
                            placeholder={appConfig.placeholder || 'string value'}
                        />
                    ) : (
                        <TextField
                            fullWidth
                            size="small"
                            sx={{ backgroundColor: 'background.paper' }}
                            value={(value as string) ?? ''}
                            onChange={handleUpdateNumOrString}
                            error={isInvalid}
                            disabled={appConfig.readonly}
                            placeholder={appConfig.placeholder || 'string value'}
                            slotProps={{
                                htmlInput: {
                                    minLength: appConfig.min,
                                    maxLength: appConfig.max,
                                },
                            }}
                        />
                    )}
                    {errorHelper}
                </EditFormField>
            );
    }
}

export default ModalFormControlComponent;
