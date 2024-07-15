import { Box, Spinner, Tooltip } from '@chakra-ui/react';
import { IFunding } from '@models/Publication.model';
import { IBLEditablePreview } from './BLEditable.models';

function BlEditableFundingSourcePreview({ isLoading, valueToPreview, onIsEditing }: IBLEditablePreview<IFunding>) {
    if (isLoading) {
        return <Spinner color="primary" />;
    }

    return (
        <Tooltip label="Click to edit" placement="top-end">
            <Box
                _hover={{ '& div': { bgColor: 'hover', transition: 'ease-in 200ms', cursor: 'pointer' } }}
                display="flex"
                onClick={onIsEditing}
                h="32px"
            >
                <Box w="86px" bgColor="gray.100" mr="1" display="flex" alignItems="center" justifyContent="center">
                    Funder
                </Box>
                <Box
                    transition="ease-out 200ms"
                    bgColor="currBgColor"
                    p="2"
                    width="218px"
                    h="100%"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                >
                    {valueToPreview.funder}
                </Box>
                <Box w="100px" bgColor="gray.100" ml="1" display="flex" alignItems="center" justifyContent="center">
                    Identifier
                </Box>
                <Box
                    transition="ease-out 200ms"
                    ml="1"
                    mr="4"
                    bgColor="currBgColor"
                    p="2"
                    flexGrow={1}
                    display="flex"
                    alignItems="center"
                >
                    {valueToPreview.id}
                </Box>
            </Box>
        </Tooltip>
    );
}

export default BlEditableFundingSourcePreview;
