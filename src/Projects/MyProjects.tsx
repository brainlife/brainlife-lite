import { Box, Heading, Input } from '@chakra-ui/react';
import ProjectsPageListItem from './ProjectsPageListItem';
import { useEffect } from 'react';
import axios from 'axios';
import useGetUserProjects from '../hooks/useGetUserProjects';

function MyProjects() {
    const { data, isLoading } = useGetUserProjects();
    console.log({ data });

    useEffect(() => {
        console.log(import.meta.env.VITE_WAREHOUSE_URL);
        const warehouseURL = import.meta.env.VITE_WAREHOUSE_URL;

        axios.get(`${warehouseURL}app/query?q=`).then((res) => {
            console.log(res.data);
        });
    }, []);

    if (isLoading) {
        return <></>;
    }

    return (
        <Box>
            <Heading mb={4} fontWeight={600} size="lg" color="primary">
                My Projects
            </Heading>

            <Input mb="2" py="6" placeholder="Search my projects" />

            {data?.projects.map((project) => (
                <ProjectsPageListItem key={project._id} {...project} />
            ))}
        </Box>
    );
}

export default MyProjects;
