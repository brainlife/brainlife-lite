import { Box, Heading, Select, Spinner, useToast } from '@chakra-ui/react';
import { ChangeEvent, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { publicationQueries } from '@/hooks/publicationQueries';
import { useQuery } from '@tanstack/react-query';
import useUpdatePublicationById from '@hooks/useUpdatePublicationById';
import DisplayLicenseInfo from '@/components/DisplayLicenseInfo/DisplayLicenseInfo';
import { LICENSE_OPTIONS } from '@/components/DisplayLicenseInfo/DisplayLicenseInfo.types';

function ProjectPublicationEditDetailsLicense() {
    const toast = useToast();
    const { publicationId } = useParams<{ publicationId: string }>();
    const { data } = useQuery(publicationQueries.detail(publicationId));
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
            {isPending ? (
                <Spinner color="primary" size="md" />
            ) : (
                <Select bgColor="currBgColor" onChange={handleSave} value={license}>
                    {LICENSE_OPTIONS.map((option) => (
                        <option key={option?.id} value={option.id}>
                            {option.label}
                        </option>
                    ))}
                </Select>
            )}
            <DisplayLicenseInfo licenseId={license} />
        </Box>
    );
}

export default ProjectPublicationEditDetailsLicense;
