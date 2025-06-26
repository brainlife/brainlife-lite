import ProjectOverviewAccordionItemCitationsApps from '@features/ProjectOverview/components/ProjectOverviewAccordionItemCitationsApps';
import ProjectOverviewAccordionItemCitationsResources from '@features/ProjectOverview/components/ProjectOverviewAccordionItemCitationsResources';
import '@features/ProjectOverview/ProjectOverview.styles.css';
import { Box, Typography } from '@mui/material';

const ProjectOverviewAccordionItemResourceUsage = function ProjectOverviewAccordionItemResourceUsage() {
    return (
        <Box>
            <Typography color="grey" variant="body2">
                The following were used to generate the data in this project. Please use the given citations to cite the
                Apps/Resources used.
            </Typography>
            <Box mb="4">
                <ProjectOverviewAccordionItemCitationsApps />
            </Box>
            <Box>
                <ProjectOverviewAccordionItemCitationsResources />
            </Box>
        </Box>
    );
};

export default ProjectOverviewAccordionItemResourceUsage;
