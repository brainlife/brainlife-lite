import { Box, Icon, Tooltip } from '@chakra-ui/react';
import { AlertCircle, AlertTriangle, CheckIcon, Database, HelpCircle, Minus, XIcon } from 'lucide-react';
import { useMemo, useRef } from 'react';

export enum EDatasetStatus {
    STORED = 'stored',
    FAILED = 'failed',
    REMOVED = 'removed',
}

function TaskDataArchiveStatus({ datasetStatus }: { datasetStatus?: string }) {
    const ref = useRef(null);
    const Component = useMemo(() => {
        switch (datasetStatus) {
            case EDatasetStatus.STORED:
                return (
                    <Tooltip label="This data is archived" shouldWrapChildren portalProps={{ containerRef: ref }}>
                        <Box mr="1" display="flex" alignItems="center">
                            <Icon color="success">
                                <Database />
                            </Icon>
                            <Icon fontSize="10" color="success">
                                <CheckIcon />
                            </Icon>
                        </Box>
                    </Tooltip>
                );
            case EDatasetStatus.FAILED:
                return (
                    <Tooltip
                        label="This data was created but it was not archived due to error."
                        shouldWrapChildren
                        portalProps={{ containerRef: ref }}
                    >
                        <Box mr="1" display="flex" alignItems="center">
                            <Icon color="red.400">
                                <Database />
                            </Icon>
                            <Icon fontSize="12" color="red.400">
                                <AlertTriangle />
                            </Icon>
                        </Box>
                    </Tooltip>
                );
            case undefined:
                return (
                    <Tooltip
                        label="This data is in the playground, but not your project. If you do not archive it, it will be removed eventually"
                        shouldWrapChildren
                        portalProps={{ containerRef: ref }}
                    >
                        <Box mr="1" display="flex" alignItems="center">
                            <Icon color="yellow.400">
                                <Database />
                            </Icon>
                            <Icon fontSize="10" color="yellow.400">
                                <Minus />
                            </Icon>
                        </Box>
                    </Tooltip>
                );

            default:
                return (
                    <Tooltip label="Status unknown" shouldWrapChildren portalProps={{ containerRef: ref }}>
                        <Box mr="1" display="flex" alignItems="center">
                            <Icon color="gray.500">
                                <Database />
                            </Icon>
                            <Icon fontSize="12" color="gray.500">
                                <HelpCircle />
                            </Icon>
                        </Box>
                    </Tooltip>
                );
        }
    }, [datasetStatus]);

    return (
        <Box display="flex" ref={ref}>
            {Component}
        </Box>
    );
}

export default TaskDataArchiveStatus;
