import { Box, Icon, Spinner, Tooltip } from '@chakra-ui/react';
import { AlertTriangle, CheckIcon, Database, HelpCircle, Hourglass, Minus, XIcon } from 'lucide-react';
import { useMemo, useRef } from 'react';

export enum EDatasetStatus {
    STORED = 'stored', // used in the server
    FAILED = 'failed', // used in the server
    REMOVED = 'removed', // only used in the client
    RUNNING = 'running', // only used in the client
    TEMPORARILY_STORED = 'temporarily_stored', // only used in the client
    UNKNOWN = 'unknown', // only used in the client
    WAITING = 'waiting', // only used in the client
}

export const DatasetStatusToColor = {
    [EDatasetStatus.RUNNING]: {
        color: 'primary',
    },
    [EDatasetStatus.STORED]: {
        color: 'success',
    },
    [EDatasetStatus.FAILED]: {
        color: 'error',
    },
    [EDatasetStatus.REMOVED]: {
        color: 'warning.600',
    },
    [EDatasetStatus.TEMPORARILY_STORED]: {
        color: 'warning',
    },
    [EDatasetStatus.UNKNOWN]: {
        color: 'gray',
    },
    [EDatasetStatus.WAITING]: {
        color: 'primary.400',
    },
};

function TaskDataArchiveStatus({ datasetStatus = EDatasetStatus.TEMPORARILY_STORED }: { datasetStatus?: string }) {
    const ref = useRef(null);
    const Component = useMemo(() => {
        const color = DatasetStatusToColor[datasetStatus as EDatasetStatus].color;
        switch (datasetStatus) {
            case EDatasetStatus.STORED:
                return (
                    <Tooltip label="Saved to project data" shouldWrapChildren portalProps={{ containerRef: ref }}>
                        <Box mr="1" display="flex" alignItems="center">
                            <Icon color={color}>
                                <Database />
                            </Icon>
                            <Icon fontSize="10" color={color}>
                                <CheckIcon />
                            </Icon>
                        </Box>
                    </Tooltip>
                );
            case EDatasetStatus.FAILED:
                return (
                    <Tooltip
                        label="This data was created but it was not saved to project data due to error."
                        shouldWrapChildren
                        portalProps={{ containerRef: ref }}
                    >
                        <Box mr="1" display="flex" alignItems="center">
                            <Icon color={color}>
                                <Database />
                            </Icon>
                            <Icon fontSize="12" color={color}>
                                <XIcon />
                            </Icon>
                        </Box>
                    </Tooltip>
                );
            case EDatasetStatus.REMOVED:
                return (
                    <Tooltip
                        label="This data was removed from the playground."
                        shouldWrapChildren
                        portalProps={{ containerRef: ref }}
                    >
                        <Box mr="1" display="flex" alignItems="center">
                            <Icon color={color}>
                                <Database />
                            </Icon>
                            <Icon fontSize="12" color={color}>
                                <AlertTriangle />
                            </Icon>
                        </Box>
                    </Tooltip>
                );
            case EDatasetStatus.RUNNING:
                return (
                    <Tooltip
                        label="The app generating this data is currently running"
                        shouldWrapChildren
                        portalProps={{ containerRef: ref }}
                    >
                        <Box mr="1" display="flex" alignItems="center">
                            <Icon color={color}>
                                <Database />
                            </Icon>
                            <Spinner width="12px" height="12px" color={color} />
                        </Box>
                    </Tooltip>
                );
            case EDatasetStatus.WAITING:
                return (
                    <Tooltip
                        label="The app generating this data is currently waiting"
                        shouldWrapChildren
                        portalProps={{ containerRef: ref }}
                    >
                        <Box mr="1" display="flex" alignItems="center">
                            <Icon color={color}>
                                <Database />
                            </Icon>
                            <Icon fontSize="10" color={color}>
                                <Hourglass />
                            </Icon>
                        </Box>
                    </Tooltip>
                );
            case EDatasetStatus.TEMPORARILY_STORED:
                return (
                    <Tooltip
                        label="This data exists in the playground, but not your project. If you do not archive it, it will be removed eventually"
                        shouldWrapChildren
                        portalProps={{ containerRef: ref }}
                    >
                        <Box mr="1" display="flex" alignItems="center">
                            <Icon color={color}>
                                <Database />
                            </Icon>
                            <Icon fontSize="10" color={color}>
                                <Minus />
                            </Icon>
                        </Box>
                    </Tooltip>
                );
            case EDatasetStatus.UNKNOWN:
            default:
                return (
                    <Tooltip label="Status unknown" shouldWrapChildren portalProps={{ containerRef: ref }}>
                        <Box mr="1" display="flex" alignItems="center">
                            <Icon color={color}>
                                <Database />
                            </Icon>
                            <Icon fontSize="12" color={color}>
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
