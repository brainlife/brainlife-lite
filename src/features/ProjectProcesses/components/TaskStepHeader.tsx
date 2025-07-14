import { ETaskStatus } from '@/models/Instance.model';
import { Box, Chip, CircularProgress, IconButton, Typography } from '@mui/material';
import { CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import React, { useMemo } from 'react';

function TaskStepHeader({
    expanded,
    setExpanded,
    name,
    branch,
    service,
    status,
    leftIcon = null,
    rightIcon = null,
}: {
    expanded: boolean;
    setExpanded: (expanded: boolean) => void;
    name: string | undefined;
    branch: string | undefined;
    service: string | undefined;
    status: ETaskStatus;
    leftIcon?: React.ReactNode | undefined;
    rightIcon?: React.ReactNode | undefined;
}) {
    const parsedName = useMemo(() => {
        if (name?.includes('(v)')) {
            return 'Validator';
        }
        return name;
    }, [name]);

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', marginBottom: '8px' }}>
            <Box sx={{ width: '24px', height: '24px' }}>
                {status === ETaskStatus.FINISHED ? (
                    <CheckCircle2 color="green" />
                ) : (
                    <CircularProgress size={18} color="info" style={{ padding: '4px' }} />
                )}
            </Box>
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    width: 'calc(100% - 30px)', // account for status icon
                }}
            >
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexGrow: 1,
                        maxWidth: `calc(100% - 30px)`, // account for accordion expand chevron
                    }}
                >
                    <Box style={{ width: '30px' }}>{leftIcon}</Box>
                    <Box
                        sx={{
                            flexGrow: 1,
                            display: 'flex',
                            flexDirection: 'column',
                            maxWidth: `calc(100% - 60px)`, // account for back/forward chevrons
                        }}
                    >
                        <Typography
                            variant="body1"
                            sx={{
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                marginBottom: '2px',
                            }}
                            color={status === ETaskStatus.FINISHED ? 'success.main' : 'info.dark'}
                        >
                            {parsedName}
                        </Typography>
                        <Box sx={{ display: 'flex' }}>
                            {service && (
                                <Chip
                                    label={service}
                                    size="small"
                                    sx={{
                                        fontSize: '10px',
                                        height: '20px',
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                    }}
                                />
                            )}
                            {branch && (
                                <Chip
                                    label={branch}
                                    size="small"
                                    sx={{
                                        fontSize: '10px',
                                        height: '20px',
                                        marginLeft: '4px',
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                    }}
                                />
                            )}
                        </Box>
                    </Box>
                    <Box style={{ width: '30px' }}>{rightIcon}</Box>
                </Box>
                <Box sx={{ width: '30px' }}>
                    <IconButton size="small" onClick={() => setExpanded(!expanded)}>
                        {expanded ? <ChevronUp /> : <ChevronDown />}
                    </IconButton>
                </Box>
            </Box>
        </Box>
    );
}

export default TaskStepHeader;
