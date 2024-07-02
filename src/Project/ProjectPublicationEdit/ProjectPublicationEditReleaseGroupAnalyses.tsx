import { AddIcon } from '@chakra-ui/icons';
import { Box, Button, Heading, Text } from '@chakra-ui/react';
import { IPublicationRelease } from '../../models/Publication.model';

function ProjectPublicationEditReleaseGroupAnalyses({
    _id,
    analyses,
}: {
    _id: string;
    analyses: IPublicationRelease['gaarchives'];
}) {
    return (
        <Box mb="4">
            <Box display="flex" justifyContent="space-between" alignItems="center">
                <Heading size="sm" color="primary.400">
                    Group Analyses
                </Heading>
                <Button colorScheme="primary" w="170px" leftIcon={<AddIcon />} size="sm">
                    Add Group Analysis
                </Button>
            </Box>
            <Text mb="2" color="muted" fontSize="sm">
                Jupyter notebooks that are attached to this publication
            </Text>
            {analyses?.length === 0 && (
                <Text fontSize="sm" color="warning">
                    No group analyses added
                </Text>
            )}
            {(analyses || []).map((analysis) => (
                <Box key={analysis._id} mb="2">
                    <Text fontSize="sm" color="muted">
                        {analysis.name}
                    </Text>
                </Box>
            ))}
        </Box>
    );
}

export default ProjectPublicationEditReleaseGroupAnalyses;
