import { AccordionButton, AccordionIcon, AccordionItem, AccordionPanel, Badge, Box, Heading } from '@chakra-ui/react';
import { IPublicationRelease } from '@models/Publication.model';
import ProjectPublicationEditReleaseDataObjects from '@features/ProjectPublicationEdit/components/ProjectPublicationEditReleaseDataObjects';
import ProjectPublicationEditReleaseDescription from '@features/ProjectPublicationEdit/components/ProjectPublicationEditReleaseDescription';
import ProjectPublicationEditReleaseGroupAnalyses from '@features/ProjectPublicationEdit/components/ProjectPublicationEditReleaseGroupAnalyses';
import ProjectPublicationEditReleaseName from '@features/ProjectPublicationEdit/components/ProjectPublicationEditReleaseName';

function ProjectPublicationEditRelease({
    name,
    desc,
    _id,
    gaarchives = [],
    isLatest,
    sets = [],
}: IPublicationRelease & { isLatest: boolean }) {
    return (
        <AccordionItem bgColor="currBgColor">
            <AccordionButton py={3}>
                <Box display="flex" alignItems="center">
                    <Heading size="sm">{name}</Heading>
                    {isLatest && (
                        <Badge colorScheme="blue" p="1" fontSize="small" ml="2">
                            Latest release
                        </Badge>
                    )}
                </Box>
                <AccordionIcon marginLeft="auto" />
            </AccordionButton>
            <AccordionPanel bgColor="currBgColor" p="8">
                <ProjectPublicationEditReleaseName name={name || ''} _id={_id || ''} />
                <ProjectPublicationEditReleaseDescription description={desc || ''} _id={_id || ''} />
                <Box>
                    <ProjectPublicationEditReleaseGroupAnalyses _id={_id || ''} analyses={gaarchives} />
                </Box>
                <Box>
                    <ProjectPublicationEditReleaseDataObjects _id={_id || ''} dataObjects={sets} />
                </Box>
            </AccordionPanel>
        </AccordionItem>
    );
}

export default ProjectPublicationEditRelease;
