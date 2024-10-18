import { Box, Checkbox, FormControl, FormErrorMessage, Heading, Input, Select, Text, Textarea } from '@chakra-ui/react';
import { ChangeEvent } from 'react';
import { IConfigureAppConfig } from './AddAppModal.types';
import AddAppModalConfigureAppFormComponentsConfigsResource from './AddAppModalConfigureAppFormComponentsConfigsResource';
import AddAppModalConfigureAppFormComponentsConfigsGithub from './AddAppModalConfigureAppFormComponentsConfigsGithub';
import { IApp } from '@/models/App.model';

function AddAppModalConfigureAppFormComponentsConfigs({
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

    console.log({ config });

    const handleUpdateBoolean = (event: ChangeEvent<HTMLInputElement>) => {
        onUpdateAppConfig(configKey, event.target.checked);
    };

    const handleUpdateEnum = (event: ChangeEvent<HTMLSelectElement>) => {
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

    switch (appConfig.type) {
        case 'preferred-resource':
            return (
                <AddAppModalConfigureAppFormComponentsConfigsResource
                    onSelectResource={handleUpdateSelected}
                    selectedResourceId={value as string}
                    appRepo={selectedApp?.github || ''}
                />
            );
        case 'github-branch':
            return (
                <AddAppModalConfigureAppFormComponentsConfigsGithub
                    onSelectGithubBranch={handleUpdateSelected}
                    selectedGithubBranch={value as string}
                    appRepo={selectedApp?.github || ''}
                />
            );
        case 'boolean':
            return (
                <Box my="4">
                    <FormControl
                        display="flex"
                        flexDirection="column"
                        isDisabled={appConfig.readonly}
                        isInvalid={isInvalid}
                    >
                        <Heading size="xs" color="primary.400" mb="1">
                            {config.configKey}
                            {!appConfig.optional && <span style={{ color: 'red' }}>*</span>}
                        </Heading>
                        <Box display="flex">
                            <Checkbox
                                size="lg"
                                mt="1"
                                mr="4"
                                isChecked={value as boolean}
                                onChange={handleUpdateBoolean}
                            />
                            <Text fontSize="xs" color="muted">
                                {appConfig.desc || ''}
                            </Text>
                        </Box>
                        <FormErrorMessage>{errorMessage}</FormErrorMessage>
                    </FormControl>
                </Box>
            );
        case 'enum':
            return (
                <Box my="4">
                    <FormControl isDisabled={appConfig.readonly} isInvalid={isInvalid}>
                        <Heading size="xs" color="primary.400">
                            {config.configKey}
                            {!appConfig.optional && <span style={{ color: 'red' }}>*</span>}
                        </Heading>
                        <Text fontSize="xs" color="muted" mb="2">
                            {appConfig.desc || ''}
                        </Text>
                        <Select onChange={handleUpdateEnum} value={value as string} size="sm" borderRadius="sm">
                            <option value="">Select an option</option>
                            {(appConfig.options || []).map(({ desc, label, value }) => (
                                <option key={value} value={value}>
                                    {label}
                                    {desc ? ` - ${desc}` : ''}
                                </option>
                            ))}
                        </Select>
                        <FormErrorMessage>{errorMessage}</FormErrorMessage>
                    </FormControl>
                </Box>
            );
        case 'number':
            return (
                <Box my="4">
                    <FormControl isDisabled={appConfig.readonly} isInvalid={isInvalid}>
                        <Heading size="xs" color="primary.400">
                            {config.configKey}
                            {!appConfig.optional && <span style={{ color: 'red' }}>*</span>}
                        </Heading>
                        <Text fontSize="xs" color="muted" mb="2">
                            {appConfig.desc}
                        </Text>
                        <Input
                            min={appConfig.min}
                            max={appConfig.max}
                            onChange={handleUpdateNumOrString}
                            value={value as number}
                            type="number"
                            size="sm"
                            borderRadius="sm"
                            placeholder={appConfig.placeholder || 'numerical value'}
                        />
                        <FormErrorMessage>{errorMessage}</FormErrorMessage>
                    </FormControl>
                </Box>
            );
        case 'string':
        default:
            return (
                <Box my="4">
                    <FormControl isDisabled={appConfig.readonly} isInvalid={isInvalid}>
                        <Heading size="xs" color="primary.400">
                            {config.configKey}
                            {!appConfig.optional && <span style={{ color: 'red' }}>*</span>}
                        </Heading>
                        <Text fontSize="xs" color="muted" mb="2">
                            {appConfig.desc}
                        </Text>
                        {appConfig.multiline ? (
                            <Textarea
                                onChange={handleUpdateTextarea}
                                value={value as string}
                                size="sm"
                                borderRadius="sm"
                                placeholder={appConfig.placeholder || 'string value'}
                            />
                        ) : (
                            <Input
                                minLength={appConfig.min}
                                maxLength={appConfig.max}
                                onChange={handleUpdateNumOrString}
                                value={value as string}
                                size="sm"
                                borderRadius="sm"
                                placeholder={appConfig.placeholder || 'string value'}
                            />
                        )}
                        <FormErrorMessage>{errorMessage}</FormErrorMessage>
                    </FormControl>
                </Box>
            );
    }
}

export default AddAppModalConfigureAppFormComponentsConfigs;
