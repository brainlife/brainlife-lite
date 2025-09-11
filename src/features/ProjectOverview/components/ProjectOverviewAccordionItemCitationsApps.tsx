import CopyButtonCitation from '@/components/CopyButton/CopyButtonCitation';
import { projectQueries } from '@/hooks/projectQueries';
import { IApp } from '@/models/App.model';
import Citation from '@components/Citation';
import { Avatar, Box, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';

function ProjectOverviewAccordionItemCitationsApps() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));

    const appsUsedToGenerateData = useMemo(() => {
        return data?.stats?.apps || [];
    }, [data]);

    if (appsUsedToGenerateData.length === 0) {
        return (
            <Box>
                <Box display="flex" mt={1}>
                    <Typography mb={1}>App citations</Typography>
                </Box>
                <Typography color="warning.main">No apps have been used yet</Typography>
            </Box>
        );
    }

    return (
        <Box>
            <Box display="flex" mt={1}>
                <Typography mb={1}>App citations</Typography>
            </Box>
            <Box maxHeight="300px" sx={{ bgcolor: 'grey.100', px: 2 }} style={{ overflowY: 'auto' }}>
                {appsUsedToGenerateData.map(({ app }) => {
                    const typedApp = app as IApp;
                    return (
                        <Box
                            key={typedApp._id}
                            display="flex"
                            my={2}
                            alignItems="center"
                            justifyContent="space-between"
                        >
                            <Avatar sx={{ mr: 2 }} src={typedApp.avatar} />
                            <Box flexGrow={1}>
                                <Typography>{typedApp?.name || ''}</Typography>
                                <Citation doi={typedApp?.doi} />
                            </Box>
                            <Box mx={1}>
                                <CopyButtonCitation doi={typedApp?.doi} />
                            </Box>
                        </Box>
                    );
                })}
            </Box>
        </Box>
    );
}

export default ProjectOverviewAccordionItemCitationsApps;
