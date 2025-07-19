import { IApp } from '@/models/App.model';
import { ITask } from '@/models/Instance.model';
import { Box, Code, Text } from '@chakra-ui/react';
import { useMemo } from 'react';

function DisplayAppConfigsChakra({
    newConfig = {},
    originalConfig = {},
    showAdvanced,
}: {
    newConfig: ITask['config'] | IApp['config'];
    originalConfig: IApp['config'];
    showAdvanced?: boolean; // if undefined, show all
}) {
    const displayConfigsList = useMemo(() => {
        return Object.entries(newConfig || {})
            .map(([key, taskValue]) => {
                const appConfigs = Object.entries(originalConfig || {}).find(([appKey]) => appKey === key);
                return {
                    taskKey: key,
                    value: taskValue,
                    appValue: appConfigs ? appConfigs[1] : undefined,
                };
            })
            .filter(({ taskKey, value, appValue }) => {
                if (taskKey[0] === '_') return false;
                if (value && value.toString().startsWith('..')) return false;
                if (appValue?.type === 'input') return false;
                if (showAdvanced) {
                    if (appValue?.advanced !== true) return false;
                } else if (showAdvanced === false) {
                    if (appValue?.advanced === true) return false;
                }
                return true;
            })
            .sort((a, b) => (a.appValue?._order || 0) - (b.appValue?._order || 0));
    }, [newConfig, originalConfig, showAdvanced]);

    return (
        <Code fontSize="xs" w="100%" p="2" maxH="130px" overflowY="auto" pb="0" bgColor="currBgColor">
            {displayConfigsList.length === 0 && (
                <Text fontSize="xs" color="warning">
                    No configurations
                </Text>
            )}
            {displayConfigsList.map(({ taskKey: configKey, value, appValue }, index) => {
                const defaultDifferentFromValue = appValue?.default !== value;

                let defaultVal;
                if (appValue.default === null || appValue.default === undefined) {
                    defaultVal = '';
                } else {
                    defaultVal = appValue.default.toString();
                }

                return (
                    <Box key={index} w="100%" display="flex" justifyContent="space-between">
                        <Box w="32%">{configKey}</Box>
                        <Box w="32%">{((value as unknown) || '').toString() || <Text color="warning">empty</Text>}</Box>
                        <Box w="32%">
                            {defaultDifferentFromValue && (
                                <Text display="inline">
                                    (default:{' '}
                                    <span style={{ color: defaultVal ? '' : 'orange' }}>{defaultVal || 'none'}</span>)
                                </Text>
                            )}
                        </Box>
                    </Box>
                );
            })}
        </Code>
    );
}

export default DisplayAppConfigsChakra;
