import { Box, Button, Chip, Link, Tooltip, Typography } from '@mui/material';
import { PieChart } from '@mui/x-charts/PieChart';
import { CloudIcon, ServerIcon } from 'lucide-react';
import DashboardCard from './Card';
import './Card.styles.css';
import { useQuery } from '@tanstack/react-query';
import { resourceQueries } from '@/hooks/resourceQueries';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { IResource } from '@/models/Resource.model';

function CardResources() {
    const [resourcesView, setResourcesView] = useState<'your-resources' | 'public-resources'>('public-resources');
    const { data } = useQuery(resourceQueries.list());
    const { auth } = useAuth();
    const initialized = useRef(false);

    const { publicResources, yourResources } = useMemo(() => {
        const publicResources: IResource[] = [];
        const yourResources: IResource[] = [];

        const userId = Number(auth?.payload?.sub);
        if (!userId || isNaN(userId)) return { publicResources: [], yourResources: [] };

        data?.resources
            .filter((r) => !r.organization)
            .forEach((resource) => {
                if (resource.gids?.includes(1)) {
                    publicResources.push(resource);
                } else if (resource.user_id === auth.payload.sub || resource.gids?.includes(userId)) {
                    yourResources.push(resource);
                }
            });

        return {
            publicResources,
            yourResources,
        };
    }, [auth?.payload?.sub, data?.resources]);

    useEffect(() => {
        if (initialized.current || !data) return;
        initialized.current = true;

        if (yourResources.length > 0) {
            setResourcesView('public-resources');
        }
    }, [yourResources, publicResources, data]);

    const resources = resourcesView === 'your-resources' ? yourResources : publicResources;

    return (
        <DashboardCard title="Resources" titleIcon={<ServerIcon size={20} />}>
            <Box py={1.5} display="flex" gap={1}>
                <Chip
                    component={Button}
                    onClick={() => setResourcesView('public-resources')}
                    size="small"
                    color="primary"
                    variant={resourcesView === 'public-resources' ? 'filled' : 'outlined'}
                    label="Public Resources"
                    sx={{ textTransform: 'none', cursor: 'pointer' }}
                />
                <Chip
                    component={Button}
                    onClick={() => setResourcesView('your-resources')}
                    size="small"
                    color="primary"
                    variant={resourcesView === 'your-resources' ? 'filled' : 'outlined'}
                    label="Your Resources"
                    sx={{ textTransform: 'none', cursor: 'pointer' }}
                />
            </Box>
            <Box
                sx={{
                    px: 1,
                    overflowY: 'auto',
                    gap: 2,
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
                }}
                className="sleek-scrollbar"
            >
                {resources.length === 0 && (
                    <Typography color="warning.dark" variant="body2">
                        No resources
                    </Typography>
                )}
                {resources.map((resource) => {
                    // const totalTasks = resource.jobsRunning + resource.jobsFinished + resource.jobsFailed;

                    return (
                        <Box
                            key={resource._id}
                            sx={{
                                p: 1.5,
                                flexGrow: { xs: 1, lg: 0 },
                                boxSizing: 'border-box',
                                border: '1px solid',
                                borderColor: 'divider',
                                borderRadius: 2,
                                display: 'flex',
                                flexDirection: 'column',
                            }}
                        >
                            <Tooltip title={resource.name} placement="top">
                                <Link
                                    component={Typography}
                                    underline="hover"
                                    variant="body2"
                                    gutterBottom
                                    title={resource.name}
                                    className="line-clamp-1"
                                    textAlign="center"
                                    sx={{ cursor: 'pointer', wordBreak: 'break-all' }}
                                >
                                    <CloudIcon size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                                    {resource.name}
                                </Link>
                            </Tooltip>

                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                                <Box sx={{ position: 'relative' }}>
                                    <PieChart
                                        width={90}
                                        height={50}
                                        hideLegend
                                        series={[
                                            {
                                                data: [
                                                    {
                                                        id: 0,
                                                        value: 23,
                                                        label: 'Running',
                                                        color: '#2196f3',
                                                    },
                                                    {
                                                        id: 1,
                                                        value: 14,
                                                        label: 'Success',
                                                        color: '#4caf50',
                                                    },
                                                    {
                                                        id: 2,
                                                        value: 8,
                                                        label: 'Failure',
                                                        color: '#f44336',
                                                    },
                                                ],
                                                innerRadius: 35,
                                                outerRadius: 45,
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
                                        <Typography variant="body1" fontWeight="bold">
                                            3
                                        </Typography>
                                        <Typography variant="body2" sx={{ fontSize: '12px' }}>
                                            Total
                                        </Typography>
                                    </Box>
                                </Box>
                            </Box>
                        </Box>
                    );
                })}
            </Box>
        </DashboardCard>
    );
}

export default CardResources;
