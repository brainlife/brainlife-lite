import { Badge, Box, Card, CardBody, CardHeader } from '@chakra-ui/react';
import { IPublicationRelease } from '../../models/Publication.model';
import ProjectPublicationEditReleaseDataObjects from './ProjectPublicationEditReleaseDataObjects';
import ProjectPublicationEditReleaseDescription from './ProjectPublicationEditReleaseDescription';
import ProjectPublicationEditReleaseGroupAnalysis from './ProjectPublicationEditReleaseGroupAnalysis';
import ProjectPublicationEditReleaseName from './ProjectPublicationEditReleaseName';

function ProjectPublicationEditRelease({
    name,
    desc,
    _id,
    gaarchives = [],
    index,
    sets = [],
}: IPublicationRelease & { index: number }) {
    return (
        <Card mb="4" variant="outline" p="6">
            <CardHeader>
                {index === 0 && (
                    <Badge colorScheme="blue" p="1" fontSize="small" mb="2">
                        Latest release
                    </Badge>
                )}
                <ProjectPublicationEditReleaseName name={name || ''} _id={_id || ''} />
            </CardHeader>
            <CardBody py="2">
                <ProjectPublicationEditReleaseDescription description={desc || ''} _id={_id || ''} />
                <Box>
                    <ProjectPublicationEditReleaseGroupAnalysis _id={_id || ''} analyses={gaarchives} />
                </Box>
                <Box>
                    <ProjectPublicationEditReleaseDataObjects _id={_id || ''} dataObjects={sets} />
                </Box>
            </CardBody>
        </Card>
    );
}

export default ProjectPublicationEditRelease;
