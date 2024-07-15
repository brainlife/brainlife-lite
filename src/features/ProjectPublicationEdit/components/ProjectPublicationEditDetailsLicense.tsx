import { Box, Heading, Select, Spinner, useToast } from '@chakra-ui/react';
import { ChangeEvent, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import useGetPublicationById from '@hooks/useGetPublicationById';
import useUpdatePublicationById from '@hooks/useUpdatePublicationById';
import ProjectPublicationShowLicenseInfo from '@components/ProjectPublicationLicenseInfo/ProjectPublicationShowLicenseInfo';
import { LICENSE_OPTIONS } from '@components/ProjectPublicationLicenseInfo/ProjectPublicationLicenseInfo.types';

function ProjectPublicationEditDetailsLicense() {
    const toast = useToast();
    const { publicationId } = useParams<{ publicationId: string }>();
    const { data } = useGetPublicationById(publicationId);
    const { mutate, isPending } = useUpdatePublicationById();
    const [license, setLicense] = useState<string>();

    useEffect(() => {
        if (!data?.license) return;
        setLicense(data.license);
    }, [data]);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const handleSave = (event: ChangeEvent<HTMLSelectElement>) => {
        if (!publicationId) return;
        const newLicense = event.target.value;
        mutate(
            {
                _id: publicationId,
                license: newLicense,
            },
            {
                onSuccess: () => {
                    toast({
                        status: 'success',
                        title: 'Publication license updated',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
                onError: () => {
                    toast({
                        status: 'error',
                        title: 'There was an error',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
            }
        );
    };

    return (
        <Box>
            <Heading size="md" mb="2" color="primary.400">
                License <span style={{ color: 'salmon' }}>*</span>
            </Heading>
            {isPending ? (
                <Spinner color="primary" size="md" />
            ) : (
                <Select onChange={handleSave} value={license}>
                    {LICENSE_OPTIONS.map((option) => (
                        <option key={option?.id} value={option.id}>
                            {option.label}
                        </option>
                    ))}
                </Select>
            )}
            <ProjectPublicationShowLicenseInfo licenseId={license} />
        </Box>
    );
}

export default ProjectPublicationEditDetailsLicense;
