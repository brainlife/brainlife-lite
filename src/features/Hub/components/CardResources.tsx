import { Box, Link, Typography } from '@mui/material';
import { PieChart } from '@mui/x-charts/PieChart';
import { CloudIcon, ServerIcon } from 'lucide-react';
import DashboardCard from './Card';
import './Card.styles.css';

const resources = [
    {
        _id: '1',
        name: 'Carbonate @ IU',
        active: false,
        type: 'cloud',
        jobsRunning: 10,
        jobsFailed: 23,
        jobsFinished: 12,
    },
    {
        _id: '2',
        name: 'quartz @ IU',
        active: true,
        type: 'cloud',
        jobsRunning: 15,
        jobsFailed: 3,
        jobsFinished: 9,
    },
    {
        _id: '3',
        name: 'slurm147',
        active: true,
        type: 'cloud',
        jobsRunning: 14,
        jobsFailed: 1,
        jobsFinished: 23,
    },
];

function CardResources() {
    return (
        <DashboardCard title="Resources" titleIcon={<ServerIcon size={20} />}>
            <Box
                sx={{
                    p: 2,
                    overflowY: 'auto',
                    gap: 2,
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                }}
                className="sleek-scrollbar"
            >
                {resources.map((resource) => {
                    const totalTasks = resource.jobsRunning + resource.jobsFinished + resource.jobsFailed;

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
                            <Link
                                component={Typography}
                                underline="hover"
                                variant="body2"
                                gutterBottom
                                title={resource.name}
                                className="line-clamp-1"
                                textAlign="center"
                                sx={{ cursor: 'pointer' }}
                            >
                                <CloudIcon size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                                {resource.name}
                            </Link>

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
                                                        value: resource.jobsRunning,
                                                        label: 'Running',
                                                        color: '#2196f3',
                                                    },
                                                    {
                                                        id: 1,
                                                        value: resource.jobsFinished,
                                                        label: 'Success',
                                                        color: '#4caf50',
                                                    },
                                                    {
                                                        id: 2,
                                                        value: resource.jobsFailed,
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
                                            {totalTasks}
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
