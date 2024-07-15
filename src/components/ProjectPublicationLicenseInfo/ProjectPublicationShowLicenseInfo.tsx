import { Box, Text, Heading, Link, Image } from '@chakra-ui/react';
import { useMemo } from 'react';
import {
    ILicenseOption,
    LICENSE_OPTIONS,
} from '@components/ProjectPublicationLicenseInfo/ProjectPublicationLicenseInfo.types';

function ProjectPublicationShowLicenseInfo({ licenseId }: { licenseId: string | undefined }) {
    const selectedLicense: ILicenseOption | undefined = useMemo(() => {
        if (!licenseId) return undefined;
        const foundLicense = LICENSE_OPTIONS.find((licenseOption) => licenseOption.id === licenseId);
        if (!foundLicense) {
            return {
                id: licenseId,
                label: `Unknown License - ${licenseId}`,
                description: '',
                imageURL: '',
                link: '',
            };
        } else {
            return foundLicense;
        }
    }, [licenseId]);

    if (!selectedLicense) {
        return <></>;
    }

    return (
        <Box my="4" borderLeft="10px solid" borderColor="gray.100" pl="4">
            <Box display="flex" alignItems="center" mb="1">
                {selectedLicense.imageURL && <Image alt="license image" mr="2" src={selectedLicense.imageURL} />}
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
    );
}

export default ProjectPublicationShowLicenseInfo;
