import { Box, Heading, useToast, Select, Spinner, Text, Image, Link } from '@chakra-ui/react';
import useUpdatePublicationById from '../../hooks/useUpdatePublicationById';
import useGetPublicationById from '../../hooks/useGetPublicationById';
import { useParams } from 'react-router-dom';
import { ChangeEvent, useEffect, useMemo, useState } from 'react';

export interface ILicenseOption {
    id: string;
    label: string;
    description: string;
    imageURL: string;
    link: string;
}

export const LICENSE_OPTIONS: ILicenseOption[] = [
    {
        id: 'ccby.40',
        label: 'CC BY 4.0 - Creative Commons / Attribution 4.0 International',
        description:
            'This license lets others distribute, remix, tweak, and build upon your work, even commercially, as long as they credit you for the original creation. This is the most accommodating of licenses offered. Recommended for maximum dissemination and use of licensed materials',
        imageURL: '//i.creativecommons.org/l/by/4.0/88x31.png',
        link: '//creativecommons.org/licenses/by/4.0/',
    },
    {
        id: 'ccbysa.30',
        label: 'CC BY-SA 3.0 - Creative Commons / Attribution-ShareAlike 3.0 Unported',
        description:
            'This license lets others remix, tweak, and build upon your work even for commercial purposes, as long as they credit you and license their new creations under the identical terms. This license is often compared to “copyleft” free and open source software licenses. All new works based on yours will carry the same license, so any derivatives will also allow commercial use. This is the license used by Wikipedia, and is recommended for materials that would benefit from incorporating content from Wikipedia and similarly licensed projects.',
        imageURL: '//i.creativecommons.org/l/by-sa/3.0/88x31.png',
        link: '//creativecommons.org/licenses/by-sa/3.0/',
    },
    {
        id: 'cc0',
        label: 'CC0 - Creative Commons / Public Domain Dedication',
        description:
            'CC0 enables scientists, educators, artists and other creators and owners of copyright- or database-protected content to waive those interests in their works and thereby place them as completely as possible in the public domain, so that others may freely build upon, enhance and reuse the works for any purposes without restriction under copyright or database law.',
        imageURL: '//i.creativecommons.org/p/zero/1.0/88x31.png',
        link: '//creativecommons.org/share-your-work/public-domain/cc0',
    },
    {
        id: 'pddl',
        label: 'PDDL - Open Data Commons / Public Domain Dedication and License',
        description:
            'The Open Data Commons - Public Domain Dedication & Licence is a document intended to allow you to freely share, modify, and use this work for any purpose and without any restrictions. This licence is intended for use on databases or their contents (“data”), either together or individually.',
        imageURL: '',
        link: '//opendatacommons.org/licenses/pddl/',
    },
    {
        id: 'pd',
        label: 'PD - Public Domain',
        description:
            'It is free for use by anyone for any purpose without restriction under copyright law. Public domain is the purest form of open/free, since no one owns or controls the material in any way.',
        imageURL: 'https://i.creativecommons.org/p/mark/1.0/88x31.png',
        link: 'https://wiki.creativecommons.org/wiki/public_domain',
    },
    {
        id: 'odc.by',
        label: 'ODC BY 1.0 - Open Data Commons / Attribution for Data/Databases',
        description:
            'The Open Data Commons Attribution License is a license agreement intended to allow users to freely share, modify, and use this Database subject only to the attribution requirements set out in Section 4.',
        imageURL: '',
        link: '//opendatacommons.org/licenses/by/',
    },
];

function ProjectPublicationEditLicense() {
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

    const selectedLicense: ILicenseOption | undefined = useMemo(() => {
        if (!license) return undefined;
        const foundLicense = LICENSE_OPTIONS.find((licenseOption) => licenseOption.id === license);
        if (!foundLicense) {
            return {
                id: license,
                label: `Unknown License - ${license}`,
                description: '',
                imageURL: '',
                link: '',
            };
        } else {
            return foundLicense;
        }
    }, [license]);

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
            {selectedLicense && (
                <Box my="4" borderLeft="10px solid" borderColor="gray.100" pl="4">
                    <Box display="flex" alignItems="center" mb="1">
                        {selectedLicense.imageURL && (
                            <Image alt="license image" mr="2" src={selectedLicense.imageURL} />
                        )}
                        <Heading size="sm">{selectedLicense.label}</Heading>
                    </Box>
                    <Text color="muted" fontSize="sm">
                        {selectedLicense.description}
                    </Text>
                    {selectedLicense.link && (
                        <Link fontSize="sm" color="blue" href={selectedLicense.link} target="_blank">
                            Read More about this license
                        </Link>
                    )}
                </Box>
            )}
        </Box>
    );
}

export default ProjectPublicationEditLicense;
