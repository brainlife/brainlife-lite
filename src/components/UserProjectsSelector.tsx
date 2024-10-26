import useGetUserProjects from '@/hooks/useGetUserProjects';
import { IProject } from '@/models/Project.model';
import { Box, Button, Input, Spinner } from '@chakra-ui/react';
import { useState } from 'react';

function UserProjectsSelector({
    onSelectProject,
    omitProjectFromOptions,
    selectedProject,
}: {
    onSelectProject: (project: IProject) => void;
    omitProjectFromOptions: string | undefined;
    selectedProject: IProject | undefined;
}) {
    const [searchedValue, setSearchedValue] = useState('');
    const { data, isLoading } = useGetUserProjects();

    const totalProjects = [...(data?.owns?.projects || []), ...(data?.memberOf?.projects || [])];
    const filteredProjects = totalProjects.filter(
        (project) =>
            project._id !== omitProjectFromOptions && project.name.toLowerCase().includes(searchedValue.toLowerCase())
    );

    if (isLoading) {
        return <Spinner />;
    }

    return (
        <Box>
            <Input
                value={searchedValue}
                onChange={(e) => setSearchedValue(e.target.value)}
                size="sm"
                placeholder="Search for projects"
            />
            <Box
                mb="2"
                overflowY="auto"
                maxH="200px"
                border="1px solid"
                borderColor="gray.200"
                borderTop={0}
                borderRadius="md"
                borderTopRadius={0}
            >
                {(filteredProjects || []).map((project) => (
                    <Button
                        onClick={() => onSelectProject(project)}
                        bgColor={selectedProject?._id === project._id ? 'gray.200' : 'white'}
                        key={project._id}
                        display="block"
                        w="100%"
                        whiteSpace="wrap"
                        size="xs"
                        h="100%"
                        py="2"
                        textAlign="left"
                        borderRadius={0}
                        variant="ghost"
                    >
                        {project.name}
                    </Button>
                ))}
            </Box>
        </Box>
    );
}

export default UserProjectsSelector;
