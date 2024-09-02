import { IApp } from '@/models/App.model';
import { ITask } from '@/models/Instance.model';
import { Box, Code, Text } from '@chakra-ui/react';
import { useMemo } from 'react';

function DisplayAppConfigs({
    taskConfig = {},
    appConfig = {},
    showAdvanced,
}: {
    taskConfig: ITask['config'];
    appConfig: IApp['config'];
    showAdvanced?: boolean; // if undefined, show all
}) {
    const displayConfigsList = useMemo(() => {
        return Object.entries(taskConfig || {})
            .map(([key, value]) => {
                const appInputConfigs = Object.entries(appConfig || {}).find(([configKey]) => configKey === key);

                return {
                    configKey: key,
                    value,
                    appInputConfigs: appInputConfigs ? appInputConfigs[1] : undefined,
                };
            })
            .filter(({ configKey, value, appInputConfigs }) => {
                if (configKey[0] === '_') return false;
                if (value && value.toString().startsWith('..')) return false;
                if (appInputConfigs?.type === 'input') return false;
                if (showAdvanced) {
                    if (appInputConfigs?.advanced !== true) return false;
                } else if (showAdvanced === false) {
                    if (appInputConfigs?.advanced === true) return false;
                }
                return true;
            })
            .sort((a, b) => (a.appInputConfigs?._order || 0) - (b.appInputConfigs?._order || 0));
    }, [taskConfig, appConfig, showAdvanced]);

    return (
        <Code fontSize="xs" w="100%" p="2" maxH="130px" overflowY="auto" pb="0">
            {displayConfigsList.length === 0 && (
                <Text fontSize="xs" color="warning">
                    No advanced configurations
                </Text>
            )}
            {displayConfigsList.map(({ configKey, value, appInputConfigs }, index) => {
                const defaultDifferentFromValue = appInputConfigs?.default !== value;
                const defaultVal = appInputConfigs?.default?.toString() ? appInputConfigs.default.toString() : '';

                return (
                    <Box key={index} w="100%" display="flex" justifyContent="space-between">
                        <Box w="32%">{configKey}</Box>
                        <Box w="32%">{value.toString() || <Text color="warning">empty</Text>}</Box>
                        <Box w="32%">
                            {defaultDifferentFromValue && (
                                <Text display="inline">
                                    (default: <span style={{ color: defaultVal ? '' : 'warning' }}>{defaultVal}</span>)
                                </Text>
                            )}
                        </Box>
                    </Box>
                );
            })}
        </Code>
    );
}

export default DisplayAppConfigs;
