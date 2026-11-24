import { resourceQueries } from '@/hooks/resourceQueries';
import { statusColors } from '@/themeMui';
import { ETaskStatus } from '@/models/Instance.model';
import { IResource } from '@/models/Resource.model';
import { Box, Chip, CircularProgress, Icon, Link, Tooltip, Typography } from '@mui/material';
import { PieChart } from '@mui/x-charts/PieChart';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, CloudIcon } from 'lucide-react';
import { useMemo } from 'react';

function CardResource({ resource }: { resource: IResource }) {
    const { data, isLoading } = useQuery(
        resourceQueries.tasks.byResourceId(resource.active ? resource._id : undefined)
    );

    const { numRunning, numFinished, numFailed } = useMemo(() => {
        return {
            numRunning: data?.running.length ?? 0,
            numFinished: data?.recent.filter((task) => task.status === ETaskStatus.FINISHED).length ?? 0,
            numFailed: data?.recent.filter((task) => task.status === ETaskStatus.FAILED).length ?? 0,
        };
    }, [data?.recent, data?.running.length]);

    return (
        <Box
            sx={{
                p: 1,
                minWidth: 0,
                boxSizing: 'border-box',
                backgroundColor: 'surfaceMuted',
                borderRadius: 2,
                display: 'flex',
                flexDirection: 'column',
                ':hover': {
                    filter: resource.active ? 'brightness(0.95)' : 'brightness(1)',
                    cursor: resource.active ? 'pointer' : 'default',
                },
            }}
        >
            <Tooltip title={resource.name} placement="top">
                <Link
                    component={Typography}
                    underline="hover"
                    variant="caption"
                    className="line-clamp-1"
                    textAlign="center"
                    sx={{
                        cursor: 'pointer',
                        wordBreak: 'break-all',
                        display: 'block',
                        mb: 0.25,
                        color: resource.active ? 'primary.main' : 'text.secondary',
                    }}
                >
                    <CloudIcon size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                    {resource.name}
                </Link>
            </Tooltip>

            {isLoading ? (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CircularProgress size={18} />
                </Box>
            ) : (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                    <Box sx={{ position: 'relative' }}>
                        {resource.active ? (
                            <>
                                <PieChart
                                    width={84}
                                    height={46}
                                    margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
                                    hideLegend
                                    series={[
                                        {
                                            data: [
                                                {
                                                    id: 0,
                                                    value: numRunning,
                                                    label: 'Running',
                                                    color: statusColors.running,
                                                },
                                                {
                                                    id: 1,
                                                    value: numFinished,
                                                    label: 'Success',
                                                    color: statusColors.success,
                                                },
                                                {
                                                    id: 2,
                                                    value: numFailed,
                                                    label: 'Failure',
                                                    color: statusColors.failure,
                                                },
                                            ],
                                            innerRadius: 28,
                                            outerRadius: 38,
                                            paddingAngle: 2,
                                            cornerRadius: 3,
                                            startAngle: -90,
                                            endAngle: 90,
                                            cx: '50%',
                                            cy: '100%',
                                        },
                                    ]}
                                />
                                <Box
                                    sx={{
                                        position: 'absolute',
                                        top: '80%',
                                        left: '50%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        transform: 'translate(-50%, -50%)',
                                    }}
                                >
                                    <Typography
                                        variant="caption"
                                        fontWeight="bold"
                                        noWrap
                                        lineHeight={1.1}
                                        sx={{ fontSize: '10px' }}
                                    >
                                        {data?.running?.length ?? 0} / {resource.config?.maxtask ?? 0}
                                    </Typography>
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        lineHeight={1.1}
                                        sx={{ fontSize: '10px' }}
                                    >
                                        running
                                    </Typography>
                                </Box>
                            </>
                        ) : (
                            <Box sx={{ py: 0.5, display: 'flex', justifyContent: 'center' }}>
                                <Chip label="Inactive" size="small" sx={{ fontSize: '12px' }} />
                            </Box>
                        )}
                    </Box>
                </Box>
            )}

            {resource.status === 'failed' && resource.status_msg && (
                <Box sx={{ mt: 0.5, display: 'flex', alignItems: 'center' }}>
                    <Icon sx={{ mr: 1, color: 'error.light', fontSize: 14 }}>
                        <AlertTriangle size={14} />
                    </Icon>
                    <Typography
                        variant="caption"
                        color="error"
                        sx={{ wordBreak: 'break-all', fontSize: '10px' }}
                        className="line-clamp-2"
                    >
                        {resource.status_msg}
                    </Typography>
                </Box>
            )}
        </Box>
    );
}

export default CardResource;
