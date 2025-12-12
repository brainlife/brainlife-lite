import { Avatar, Box, Card, CardContent, Chip, Typography } from '@mui/material';
import DonutChart, { IDonutChartSegment } from '@components/DonutChart';
import { IProject } from '@models/Project.model';
import { BrainCog, Cloud, Globe, LockIcon, PersonStanding } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { memo, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { usesS3Storage } from '@/utils/Project.helpers';

function ProjectsPageListItem(project: IProject) {
    const { name, desc, avatar, stats, access, listed, _id } = project;

    const prettyFileSize = useMemo(() => {
        const prettyByteResult = prettyBytes(stats?.datasets?.size || 0);
        return ` (${prettyByteResult})`;
    }, [stats?.datasets?.size]);

    const projectUsesS3Storage = usesS3Storage(project);

    const runProgress = useMemo(() => {
        const statsAsList: IDonutChartSegment[] = [];
        if (stats?.instances?.requested) {
            statsAsList.push({
                label: 'Jobs Requested',
                value: stats?.instances?.requested || 0,
                color: '#50bfff',
            });
        }
        if (stats?.instances?.running) {
            statsAsList.push({
                label: 'Jobs Running',
                value: stats?.instances?.running || 0,
                color: '#007bff',
            });
        }
        if (stats?.instances?.failed) {
            statsAsList.push({
                label: 'Jobs Failed',
                value: stats?.instances?.failed || 0,
                color: '#dc3545',
            });
        }
        if (stats?.instances?.finished) {
            statsAsList.push({
                label: 'Jobs Finished',
                value: stats?.instances?.finished || 0,
                color: '#28a745',
            });
        }
        if (stats?.instances?.stopped) {
            statsAsList.push({
                label: 'Jobs Stopped',
                value: stats?.instances?.stopped || 0,
                color: '#ffa200',
            });
        }
        return statsAsList;
    }, [stats]);

    const isPrivate = access === 'private';

    return (
        <Card sx={{ borderRadius: 0, my: 1 }}>
            <CardContent sx={{ padding: '0px !important' }}>
                <Box
                    component={Link}
                    to={`/projects/${_id}`}
                    sx={{
                        textDecoration: 'none',
                        color: 'inherit',
                        padding: '0.5rem 0',
                        display: 'flex',
                        alignItems: 'center',
                        transition: 'ease-in-out 0.2s',
                        '&:hover': {
                            bgcolor: 'action.hover',
                            transition: 'ease-in-out 0.2s',
                        },
                    }}
                >
                    <Box
                        sx={{
                            mr: 2,
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            minHeight: '100px',
                            minWidth: '100px',
                            position: 'relative',
                        }}
                    >
                        <DonutChart height="90px" width="90px" segments={runProgress} />
                        <Avatar
                            src={avatar}
                            sx={{
                                position: 'absolute',
                                width: '40px',
                                height: '40px',
                                mb: '3px',
                                ml: '2px',
                            }}
                        />
                    </Box>
                    <Box
                        sx={{
                            flexGrow: 1,
                            display: 'flex',
                            justifyContent: 'center',
                            flexDirection: 'column',
                        }}
                    >
                        <Typography
                            variant="h6"
                            color="primary"
                            sx={{
                                mb: 1,
                                display: 'flex',
                                alignItems: 'center',
                                fontSize: '1rem',
                                fontWeight: 600,
                            }}
                        >
                            {name}
                        </Typography>
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                                mb: 1,
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                            }}
                        >
                            {desc}
                        </Typography>
                        <Box>
                            {isPrivate ? (
                                <Chip
                                    icon={<LockIcon size={16} />}
                                    label={listed ? 'Listed' : 'Private'}
                                    color="secondary"
                                    size="small"
                                />
                            ) : (
                                <Chip icon={<Globe size={16} />} label="Public" color="primary" size="small" />
                            )}
                            {projectUsesS3Storage && (
                                <Chip
                                    icon={<Cloud size={16} />}
                                    label="S3 Storage"
                                    color="info"
                                    size="small"
                                    style={{ marginLeft: '4px' }}
                                />
                            )}
                        </Box>
                    </Box>
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            color: 'primary.main',
                            minWidth: '220px',
                            width: '220px',
                            ml: 2,
                        }}
                    >
                        <Typography
                            variant="body2"
                            sx={{
                                mb: 1,
                                display: 'flex',
                                alignItems: 'center',
                                fontSize: '0.875rem',
                            }}
                        >
                            <PersonStanding size={16} style={{ marginRight: '8px' }} />
                            {stats?.datasets?.subject_count || 0} subjects
                        </Typography>
                        <Typography
                            variant="body2"
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                fontSize: '0.875rem',
                            }}
                        >
                            <BrainCog size={16} style={{ marginRight: '8px' }} />
                            {stats?.datasets?.count || 0} data objects
                            {prettyFileSize}
                        </Typography>
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
}

const Memoized = memo(ProjectsPageListItem);

export default Memoized;
