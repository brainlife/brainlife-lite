import { AddIcon } from '@chakra-ui/icons';
import { Box, Button, Heading, Text } from '@chakra-ui/react';
import { IPublicationRelease } from '../../models/Publication.model';
import Datatype from '../../components/Datatype';

function ProjectPublicationEditReleaseDataObjects({
    _id,
    dataObjects,
}: {
    _id: string;
    dataObjects: IPublicationRelease['sets'];
}) {
    return (
        <Box>
            <Box display="flex" mb="2" justifyContent="space-between" alignItems="center">
                <Heading size="sm" color="primary.400">
                    Data Objects
                </Heading>
                <Button w="170px" size="sm" colorScheme="primary" leftIcon={<AddIcon />}>
                    Add Data Object
                </Button>
            </Box>
            <Box>
                {dataObjects?.length === 0 && (
                    <Text fontSize="sm" color="warning">
                        No data objects added
                    </Text>
                )}
                {(dataObjects || []).map((dataObject) => (
                    <Datatype
                        key={dataObject._id}
                        supportsJupyterNotebook={dataObject?.datatype?.groupAnalysis || false}
                        name={dataObject?.datatype?.name || ''}
                        description=""
                        datatypeTags={dataObject?.datatype_tags || []}
                    />
                ))}
            </Box>
        </Box>
    );
}

export default ProjectPublicationEditReleaseDataObjects;
