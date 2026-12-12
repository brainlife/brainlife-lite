import { IApp } from '@/domains/app/App.model';
import { Box, Chip, Link, Typography } from '@mui/material';
import { Activity, Calendar, Clock, ExternalLink, Users } from 'lucide-react';
import { ReactElement } from 'react';

function formatAverageRuntimeRange(meanMs: number | undefined, stdMs: number | undefined): string | undefined {
    if (meanMs === undefined || meanMs === null || !Number.isFinite(meanMs)) return undefined;

    const std = stdMs ?? 0;

    let min = Math.round((meanMs - std / 3) / (1000 * 60));
    if (min < 0) min = 0;
    const max = Math.round((meanMs + std / 3) / (1000 * 60));

    if (max < 90) {
        return `${min} - ${max} min`;
    }

    const minHours = Math.round((min / 60) * 10) / 10;
    const maxHours = Math.round((max / 60) * 10) / 10;
    return `${minHours} - ${maxHours} hour`;
}

function AppStatsBar({ app }: { app: IApp }) {
    const stats = app.stats;
    const registeredDate = app.create_date ? new Date(app.create_date).toLocaleDateString() : undefined;
    const runtimeMean = stats?.runtime_mean ?? stats?.serviceinfo?.runtime_mean;
    const runtimeStd = stats?.runtime_std ?? stats?.serviceinfo?.runtime_std;
    const avgRuntime = formatAverageRuntimeRange(runtimeMean, runtimeStd);
    const users = stats?.users ?? stats?.serviceinfo?.users;
    const requested = stats?.requested ?? stats?.serviceinfo?.counts?.requested;

    const chips: { label: string; key: string; icon: ReactElement; href?: string }[] = [];

    if (app.doi)
        chips.push({
            key: 'doi',
            label: `DOI: ${app.doi}`,
            icon: <ExternalLink size={14} />,
            href: `https://doi.org/${app.doi}`,
        });
    if (users !== undefined) chips.push({ key: 'users', label: `Users: ${users}`, icon: <Users size={14} /> });
    if (requested !== undefined)
        chips.push({ key: 'requested', label: `Requests: ${requested}`, icon: <Activity size={14} /> });
    if (avgRuntime) {
        chips.push({ key: 'runtime', label: `Avg runtime: ${avgRuntime}`, icon: <Clock size={14} /> });
    }
    if (registeredDate)
        chips.push({ key: 'registered', label: `Registered: ${registeredDate}`, icon: <Calendar size={14} /> });

    if (chips.length === 0) {
        return (
            <Typography variant="body2" color="text.secondary">
                No usage statistics available
            </Typography>
        );
    }

    return (
        <Box
            sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 1,
                justifyContent: 'flex-start',
                alignItems: 'flex-start',
                alignContent: 'flex-start',
                width: '100%',
            }}
        >
            {chips.map((chip) => {
                const isDoiLink = chip.key === 'doi' && !!chip.href;

                return (
                    <Chip
                        key={chip.key}
                        size="small"
                        icon={chip.icon}
                        label={chip.label}
                        variant={isDoiLink ? 'filled' : 'outlined'}
                        color={isDoiLink ? 'info' : 'primary'}
                        component={chip.href ? Link : 'div'}
                        href={chip.href}
                        target={chip.href ? '_blank' : undefined}
                        rel={chip.href ? 'noopener noreferrer' : undefined}
                        clickable={!!chip.href}
                        sx={{
                            borderRadius: '14px',
                            py: 0.5,
                            px: 1,
                            height: 'auto',
                            ...(isDoiLink && {
                                fontWeight: 600,
                                '&:hover': {
                                    bgcolor: 'info.dark',
                                },
                                '& .MuiChip-icon': {
                                    color: 'inherit',
                                },
                            }),
                        }}
                    />
                );
            })}
        </Box>
    );
}

export default AppStatsBar;
