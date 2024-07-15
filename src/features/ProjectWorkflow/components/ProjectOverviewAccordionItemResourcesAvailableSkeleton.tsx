import { Box, Skeleton } from '@chakra-ui/react';

function ProjectOverviewAccordionItemResourcesAvailableSkeleton() {
    return (
        <Box display="flex">
            <Skeleton
                borderRadius=""
                h="60px"
                mr="8px"
                mt="8px"
                mb="8px"
                width={{
                    base: '100%',
                    lg: '200px',
                }}
            />
            <Skeleton
                borderRadius=""
                h="60px"
                mr="8px"
                mt="8px"
                mb="8px"
                width={{
                    base: '100%',
                    lg: '200px',
                }}
            />
            <Skeleton
                borderRadius=""
                h="60px"
                mr="8px"
                mt="8px"
                mb="8px"
                width={{
                    base: '100%',
                    lg: '200px',
                }}
            />
        </Box>
    );
}

export default ProjectOverviewAccordionItemResourcesAvailableSkeleton;
