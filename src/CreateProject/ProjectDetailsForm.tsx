import { Box, Button, FormControl, FormLabel, Input, Select, Textarea } from '@chakra-ui/react';

function ProjectDetailsForm({ onNext }: { onNext: () => void }) {
    return (
        <Box>
            <FormControl>
                <FormLabel>Name</FormLabel>
                <Input placeholder="Your new project name" />
            </FormControl>
            <FormControl my="4">
                <FormLabel>Organization</FormLabel>
                <Select placeholder="No organization selected">
                    <option>My organization</option>
                </Select>
            </FormControl>
            <FormControl my="4">
                <FormLabel>Add collaborators</FormLabel>
                <Input placeholder="Search..." />
            </FormControl>
            <FormControl my="4">
                <FormLabel>Description</FormLabel>
                <Textarea placeholder="Your new project description" />
            </FormControl>
            <Box
                position="fixed"
                left={0}
                width="100%"
                px=""
                bottom={0}
                padding={{
                    base: '0.5rem 2rem',
                    md: '0.5rem 6rem',
                    lg: '0.5rem 8rem',
                    xl: '0.5rem 10rem',
                }}
            >
                <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box></Box>
                    <Box display="flex" alignItems="center">
                        <Button onClick={() => onNext()} size="md" variant="solid" width="200px" colorScheme="green">
                            NEXT
                        </Button>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default ProjectDetailsForm;
