import {
    Box,
    Icon,
    Spinner,
    Step,
    StepIndicator,
    Stepper,
    StepSeparator,
    StepTitle,
    Text,
    Tooltip,
} from '@chakra-ui/react';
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
    FAILED_BUT_STORED = 'failed_but_stored', // only used in the client, this means that the app failed to run but this data has been archived
    FAILED_BUT_APP_SUCCEEDED = 'failed_but_app_succeeded', // only used in the client, this means that the app was successful but the data archive task itself failed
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
    [EDatasetStatus.FAILED_BUT_STORED]: {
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
    [EDatasetStatus.FAILED_BUT_APP_SUCCEEDED]: {
        color: 'error',
    },
};

function TaskDataArchiveStatus({
    datasetStatus = EDatasetStatus.TEMPORARILY_STORED,
}: {
    datasetStatus?: EDatasetStatus;
}) {
    const ref = useRef(null);
    const Component = useMemo(() => {
        const color = DatasetStatusToColor[datasetStatus].color;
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
            case EDatasetStatus.FAILED_BUT_APP_SUCCEEDED:
                return (
                    <Tooltip
                        label={
                            <Box p="2">
                                <Stepper index={1} size="small">
                                    <Step>
                                        <StepIndicator border="0px" background="transparent !important">
                                            <Icon color="success">
                                                <CheckIcon />
                                            </Icon>
                                        </StepIndicator>
                                        <Box>
                                            <StepTitle>App Run</StepTitle>
                                        </Box>
                                        <StepSeparator />
                                    </Step>
                                    <Step>
                                        <StepIndicator border="0px">
                                            <Icon color="error">
                                                <XIcon />
                                            </Icon>
                                        </StepIndicator>
                                        <Box>
                                            <StepTitle>
                                                <Text color="error">Stored in project</Text>
                                            </StepTitle>
                                        </Box>
                                    </Step>
                                </Stepper>
                                <Text fontSize="xs" mt="2">
                                    Although the app was successful and the data was created, it was not saved to the
                                    project due to an error
                                </Text>
                            </Box>
                        }
                        shouldWrapChildren
                        portalProps={{ containerRef: ref }}
                    >
                        <Box mr="1" display="flex" alignItems="center">
                            <Icon color={color}>
                                <Database />
                            </Icon>
                            <Box display="flex" flexDirection="column">
                                <Icon fontSize="10" color={color}>
                                    <CheckIcon />
                                </Icon>
                                <Icon fontSize="12" color={color}>
                                    <XIcon />
                                </Icon>
                            </Box>
                        </Box>
                    </Tooltip>
                );
            case EDatasetStatus.FAILED:
                return (
                    <Tooltip
                        label="The app producing this data failed. Please check the app that produced this data for errors."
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
            case EDatasetStatus.FAILED_BUT_STORED:
                return (
                    <Tooltip
                        label={
                            <Box p="2">
                                <Stepper index={1} size="small">
                                    <Step>
                                        <StepIndicator border="0px" background="transparent !important">
                                            <Icon color="error">
                                                <XIcon />
                                            </Icon>
                                        </StepIndicator>
                                        <Box>
                                            <StepTitle>
                                                <Text color="error">App Run</Text>
                                            </StepTitle>
                                        </Box>
                                        <StepSeparator />
                                    </Step>
                                    <Step>
                                        <StepIndicator border="0px">
                                            <Icon color="success">
                                                <CheckIcon />
                                            </Icon>
                                        </StepIndicator>
                                        <Box>
                                            <StepTitle>
                                                <Text>Stored in project</Text>
                                            </StepTitle>
                                        </Box>
                                    </Step>
                                </Stepper>
                                <Text fontSize="xs" mt="2">
                                    The app has failed, but this data already exists in the project (maybe from a
                                    previous app run)
                                </Text>
                            </Box>
                        }
                        shouldWrapChildren
                        portalProps={{ containerRef: ref }}
                    >
                        <Box mr="1" display="flex" alignItems="center">
                            <Icon color={color}>
                                <Database />
                            </Icon>
                            <Box display="flex" flexDirection="column">
                                <Icon fontSize="10" color={color}>
                                    <XIcon />
                                </Icon>
                                <Icon fontSize="10" color={color}>
                                    <CheckIcon />
                                </Icon>
                            </Box>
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
