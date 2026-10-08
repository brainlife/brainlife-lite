import PageSection from '@/components/PageSection';
import { useAuth } from '@/contexts/AuthContext';
import { resourceQueries } from '@/hooks/resourceQueries';
import { IResource } from '@/models/Resource.model';
import { Box, Button, Chip, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';

import { useEffect, useMemo, useRef, useState } from 'react';
import './Card.styles.css';
import CardResource from './CardResource';

function CardResources() {
    const [resourcesView, setResourcesView] = useState<'user-resources' | 'public-resources' | 'shared-resources'>(
        'public-resources'
    );
    const { data } = useQuery(resourceQueries.list());
    const { auth } = useAuth();
    const initialized = useRef(false);

    const { publicResources, userResources, sharedResources } = useMemo(() => {
        const publicResources: IResource[] = [];
        const userResources: IResource[] = [];
        const sharedResources: IResource[] = [];

        const userId = auth?.payload?.sub;
        if (userId === undefined) return { publicResources: [], sharedResources: [], userResources: [] };

        data?.resources
            .filter((r) => !r.organization)
            .sort((a, b) => {
                if (b.active && a.active) return 0;
                else if (b.active) return 1;
                else if (a.active) return -1;
                else return 0;
            })
            // .filter((r) => r.active)
            .forEach((resource) => {
                if (resource.gids?.includes(1)) {
                    publicResources.push(resource);
                } else if (resource.user_id === `${userId}` || resource.gids?.includes(userId)) {
                    userResources.push(resource);
                } else {
                    sharedResources.push(resource);
                }
            });

        return {
            publicResources,
            sharedResources,
            userResources,
        };
    }, [auth?.payload?.sub, data?.resources]);

    useEffect(() => {
        if (initialized.current || !data) return;
        initialized.current = true;
        if (userResources.length > 0) {
            setResourcesView('user-resources');
        }
    }, [userResources, publicResources, data]);

    const resources =
        resourcesView === 'user-resources'
            ? userResources
            : resourcesView === 'shared-resources'
              ? sharedResources
              : publicResources;

    return (
        <PageSection title="Resources" accent="projects">
            <Box py={1.5} display="flex" gap={1} sx={{ flexShrink: 0 }}>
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
                    onClick={() => setResourcesView('shared-resources')}
                    size="small"
                    color="primary"
                    variant={resourcesView === 'shared-resources' ? 'filled' : 'outlined'}
                    label="Shared Resources"
                    sx={{ textTransform: 'none', cursor: 'pointer' }}
                />
                <Chip
                    component={Button}
                    onClick={() => setResourcesView('user-resources')}
                    size="small"
                    color="primary"
                    variant={resourcesView === 'user-resources' ? 'filled' : 'outlined'}
                    label="Your Resources"
                    sx={{ textTransform: 'none', cursor: 'pointer' }}
                />
            </Box>
            <Box
                sx={{
                    overflowY: 'auto',
                    gap: 2,
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                    flex: 1,
                    minHeight: 0,
                    alignContent: 'start',
                }}
                className="sleek-scrollbar"
            >
                {resources.length === 0 && (
                    <Typography color="warning.dark" variant="body2">
                        No resources
                    </Typography>
                )}
                {resources.map((resource) => (
                    <CardResource key={resource._id} resource={resource} />
                ))}
            </Box>
        </PageSection>
    );
}

export default CardResources;
