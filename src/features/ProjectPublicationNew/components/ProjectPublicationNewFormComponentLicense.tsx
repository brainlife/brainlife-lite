import { LICENSE_OPTIONS } from '@components/ProjectPublicationLicenseInfo/ProjectPublicationLicenseInfo.types';
import { FormControl, FormErrorMessage, Select, Heading } from '@chakra-ui/react';
import { ChangeEvent, FocusEvent, memo } from 'react';
import ProjectPublicationShowLicenseInfo from '@components/ProjectPublicationLicenseInfo/ProjectPublicationShowLicenseInfo';

function ProjectPublicationNewFormComponentLicense({
    value,
    onChange,
    onBlur,
    isInvalid,
    errorMessage = '',
}: {
    value: string;
    onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
    onBlur: (event: FocusEvent<HTMLSelectElement>) => void;
    isInvalid: boolean;
    errorMessage?: string;
}) {
    return (
        <FormControl mt="4" isInvalid={isInvalid}>
            <Heading size="sm" color="primary.400" mb="2">
                License <span style={{ color: 'red' }}>*</span>
            </Heading>
            <Select
                required
                name="license"
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                placeholder="Select license"
            >
                {LICENSE_OPTIONS.map((license) => (
                    <option key={license.id} value={license.id}>
                        {license.label}
                    </option>
                ))}
            </Select>
            <ProjectPublicationShowLicenseInfo licenseId={value} />
            <FormErrorMessage>{errorMessage}</FormErrorMessage>
        </FormControl>
    );
}

const Memoized = memo(ProjectPublicationNewFormComponentLicense);

export default Memoized;
