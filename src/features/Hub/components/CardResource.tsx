import { resourceQueries } from '@/hooks/resourceQueries';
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

    const borderColor = useMemo(() => {
        if (resource.active) {
            if (resource.status === 'failed') return 'red.200';
            if (resource.status === 'ok') return 'green.200';
            return 'grey.300';
        }
        return 'grey.50';
    }, [resource.active, resource.status]);

    const backgroundColor = useMemo(() => {
        if (resource.active) {
            if (resource.status === 'failed') return 'red.50';
            if (resource.status === 'ok') return 'green.50';
            return 'grey.50';
        }
        return 'grey.50';
    }, [resource.active, resource.status]);

    return (
        <Box
            key={resource._id}
            sx={{
                p: 1.5,
                flexGrow: { xs: 1, lg: 0 },
                boxSizing: 'border-box',
                border: '1px solid',
                borderColor: borderColor,
                backgroundColor: backgroundColor,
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
                    variant="body2"
                    gutterBottom
                    className="line-clamp-1"
                    textAlign="center"
                    sx={{
                        cursor: 'pointer',
                        wordBreak: 'break-all',
                        color: resource.active ? 'primary.dark' : 'secondary.dark',
                    }}
                >
                    <CloudIcon size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                    {resource.name}
                </Link>
            </Tooltip>

            {isLoading ? (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CircularProgress />
                </Box>
            ) : (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                    <Box sx={{ position: 'relative' }}>
                        {resource.active ? (
                            <>
                                <PieChart
                                    width={110}
                                    height={60}
                                    hideLegend
                                    series={[
                                        {
                                            data: [
                                                {
                                                    id: 0,
                                                    value: numRunning,
                                                    label: 'Running',
                                                    color: '#2196f3',
                                                },
                                                {
                                                    id: 1,
                                                    value: numFinished,
                                                    label: 'Success',
                                                    color: '#4caf50',
                                                },
                                                {
                                                    id: 2,
                                                    value: numFailed,
                                                    label: 'Failure',
                                                    color: '#f44336',
                                                },
                                            ],
                                            innerRadius: 45,
                                            outerRadius: 55,
                                            paddingAngle: 2,
                                            cornerRadius: 4,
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
                                        top: '65%',
                                        left: '50%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        transform: 'translate(-50%, -50%)',
                                    }}
                                >
                                    <Typography variant="body1" fontWeight="bold" noWrap>
                                        {data?.running?.length ?? 0} / {resource.config?.maxtask}
                                    </Typography>

                                    <Typography variant="body2" sx={{ fontSize: '12px' }}>
                                        running
                                    </Typography>
                                </Box>
                            </>
                        ) : (
                            <Box my={2}>
                                <Chip label="Inactive" size="small" />
                            </Box>
                        )}
                    </Box>
                </Box>
            )}

            {resource.status === 'failed' && resource.status_msg && (
                <Box mt={1} sx={{ display: 'flex', alignItems: 'center' }}>
                    <Icon sx={{ mr: 1, color: 'error.light' }}>
                        <AlertTriangle size={18} />
                    </Icon>
                    <Typography
                        variant="body2"
                        color="error"
                        sx={{ fontSize: '12px', wordBreak: 'break-word' }}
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
