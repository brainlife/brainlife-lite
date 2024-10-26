import useCreateProject from '@/hooks/useCreateProject';
import { ICollection } from '@/models/Collection.model';
import { FormControl, FormLabel, Input, Button, Box } from '@chakra-ui/react';
import { useState } from 'react';

function CollectionsPageCopyButtonNew({
    collection,
    onClose,
    onCreateNewProject,
}: {
    collection: ICollection | undefined;
    onClose: () => void;
    onCreateNewProject: (projectId: string) => void;
}) {
    const { mutate, isPending } = useCreateProject();

    const [projectDetails, setProjectDetails] = useState({
        name: collection?.dataset_description?.Name || '',
        description: `Imported from ${collection?.path}`,
    });

    const handleSubmit = () => {
        mutate(
            {
                name: projectDetails.name || '',
                desc: projectDetails.description || '',
            },
            {
                onSuccess: (res) => {
                    onCreateNewProject(res.data._id);
                },
                onError: () => {},
            }
        );
    };

    return (
        <Box>
            <FormControl mb="2">
                <FormLabel mb="0" fontSize="xs">
                    Project name
                </FormLabel>
                <Input
                    value={projectDetails.name}
                    size="sm"
                    fontSize="xs"
                    onChange={(e) =>
                        setProjectDetails({
                            ...projectDetails,
                            name: e.target.value,
                        })
                    }
                />
            </FormControl>
            <FormControl>
                <FormLabel mb="0" fontSize="xs">
                    Project Description
                </FormLabel>
                <Input
                    value={projectDetails.description}
                    size="sm"
                    fontSize="xs"
                    onChange={(e) =>
                        setProjectDetails({
                            ...projectDetails,
                            description: e.target.value,
                        })
                    }
                />
            </FormControl>
            <Box display="flex" justifyContent="space-between" mt="4">
                <Button onClick={onClose} variant="solid" colorScheme="red" size="sm" w="48%">
                    Cancel
                </Button>
                <Button
                    variant="solid"
                    colorScheme="primary"
                    size="sm"
                    w="48%"
                    isLoading={isPending}
                    onClick={handleSubmit}
                >
                    Submit
                </Button>
            </Box>
        </Box>
    );
}

export default CollectionsPageCopyButtonNew;
