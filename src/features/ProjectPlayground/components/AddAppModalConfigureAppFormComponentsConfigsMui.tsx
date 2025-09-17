import {
    Box,
    Checkbox,
    FormControl,
    FormControlLabel,
    FormHelperText,
    MenuItem,
    Select,
    TextField,
    Typography,
} from '@mui/material';
import { ChangeEvent } from 'react';
import { SelectChangeEvent } from '@mui/material';
import { IConfigureAppConfig } from './AddAppModal.types';
import AddAppModalConfigureAppFormComponentsConfigsResourceMui from './AddAppModalConfigureAppFormComponentsConfigsResourceMui';
import AddAppModalConfigureAppFormComponentsConfigsGithubMui from './AddAppModalConfigureAppFormComponentsConfigsGithubMui';
import { IApp } from '@/models/App.model';

function AddAppModalConfigureAppFormComponentsConfigsMui({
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

    const handleUpdateBoolean = (event: ChangeEvent<HTMLInputElement>) => {
        onUpdateAppConfig(configKey, event.target.checked);
    };

    const handleUpdateEnum = (event: SelectChangeEvent<string>) => {
        onUpdateAppConfig(configKey, event.target.value);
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

    const configType = appConfig.type as string;

    if (configType === 'preferred-resource') {
        return (
            <AddAppModalConfigureAppFormComponentsConfigsResourceMui
                onSelectResource={handleUpdateSelected}
                selectedResourceId={value as string}
                appRepo={selectedApp?.github || ''}
            />
        );
    }

    if (configType === 'github-branch') {
        return (
            <AddAppModalConfigureAppFormComponentsConfigsGithubMui
                onSelectGithubBranch={handleUpdateSelected}
                selectedGithubBranch={value as string}
                appRepo={selectedApp?.github || ''}
            />
        );
    }

    switch (appConfig.type) {
        case 'boolean':
            return (
                <Box sx={{ my: 2 }}>
                    <FormControl
                        disabled={appConfig.readonly}
                        error={isInvalid}
                        sx={{ display: 'flex', flexDirection: 'column' }}
                        fullWidth
                    >
                        <Typography variant="subtitle2" color="primary">
                            {config.configKey}
                            {!appConfig.optional && <span style={{ color: 'red', marginLeft: '2px' }}>*</span>}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        sx={{ marginRight: '1rem' }}
                                        checked={value as boolean}
                                        onChange={handleUpdateBoolean}
                                        size="medium"
                                    />
                                }
                                label={
                                    <Typography variant="body2" color="text.secondary">
                                        {appConfig.desc || ''}
                                    </Typography>
                                }
                            />
                        </Box>
                        {isInvalid && errorMessage && <FormHelperText error>{errorMessage}</FormHelperText>}
                    </FormControl>
                </Box>
            );
        case 'enum':
            return (
                <Box sx={{ my: 2 }}>
                    <FormControl disabled={appConfig.readonly} error={isInvalid} size="small" fullWidth>
                        <Typography variant="body2" gutterBottom>
                            {config.configKey}
                            {!appConfig.optional && <span style={{ color: 'red' }}>*</span>}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                            {appConfig.desc || ''}
                        </Typography>
                        <Select value={value as string} onChange={handleUpdateEnum} size="small">
                            {(appConfig.options || []).map(({ desc, label, value }) => (
                                <MenuItem key={value} value={value}>
                                    {label}
                                    {desc ? ` - ${desc}` : ''}
                                </MenuItem>
                            ))}
                        </Select>
                        {isInvalid && errorMessage && <FormHelperText error>{errorMessage}</FormHelperText>}
                    </FormControl>
                </Box>
            );
        case 'number':
            return (
                <Box sx={{ my: 2 }}>
                    <FormControl disabled={appConfig.readonly} error={isInvalid} size="small" fullWidth>
                        <Typography variant="subtitle2" color="primary" sx={{ mb: 1 }}>
                            {config.configKey}
                            {!appConfig.optional && <span style={{ color: 'red' }}>*</span>}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            {appConfig.desc}
                        </Typography>
                        <TextField
                            type="number"
                            value={value as number}
                            onChange={handleUpdateNumOrString}
                            size="small"
                            placeholder={appConfig.placeholder || 'numerical value'}
                            inputProps={{
                                min: appConfig.min,
                                max: appConfig.max,
                            }}
                        />
                        {isInvalid && errorMessage && <FormHelperText error>{errorMessage}</FormHelperText>}
                    </FormControl>
                </Box>
            );
        case 'string':
        default:
            return (
                <Box sx={{ my: 2 }}>
                    <FormControl disabled={appConfig.readonly} error={isInvalid} size="small" fullWidth>
                        <Typography variant="subtitle2" color="primary" sx={{ mb: 1 }}>
                            {config.configKey}
                            {!appConfig.optional && <span style={{ color: 'red' }}>*</span>}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            {appConfig.desc}
                        </Typography>
                        {appConfig.multiline ? (
                            <TextField
                                multiline
                                value={value as string}
                                onChange={handleUpdateTextarea}
                                size="small"
                                placeholder={appConfig.placeholder || 'string value'}
                                rows={3}
                            />
                        ) : (
                            <TextField
                                value={value as string}
                                onChange={handleUpdateNumOrString}
                                size="small"
                                placeholder={appConfig.placeholder || 'string value'}
                                inputProps={{
                                    minLength: appConfig.min,
                                    maxLength: appConfig.max,
                                }}
                            />
                        )}
                        {isInvalid && errorMessage && <FormHelperText error>{errorMessage}</FormHelperText>}
                    </FormControl>
                </Box>
            );
    }
}

export default AddAppModalConfigureAppFormComponentsConfigsMui;
