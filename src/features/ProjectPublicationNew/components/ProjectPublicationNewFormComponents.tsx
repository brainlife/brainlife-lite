/* eslint-disable @typescript-eslint/no-explicit-any */
import { WarningIcon } from '@chakra-ui/icons';
import { Box, Button, Icon, Text } from '@chakra-ui/react';
import { FormikProps } from 'formik';
import { useCallback } from 'react';
import { IFunding, IPublication } from '@models/Publication.model';
import ProjectPublicationNewFormAuthors from '@features/ProjectPublicationNew/components/ProjectPublicationNewFormComponentAuthors';
import ProjectPublicationNewFormComponentContributors from '@features/ProjectPublicationNew/components/ProjectPublicationNewFormComponentContributors';
import ProjectPublicationNewFormDescription from '@features/ProjectPublicationNew/components/ProjectPublicationNewFormComponentDescription';
import ProjectPublicationNewFormComponentFundingSources from '@features/ProjectPublicationNew/components/ProjectPublicationNewFormComponentFundingSources';
import ProjectPublicationNewFormLicense from '@features/ProjectPublicationNew/components/ProjectPublicationNewFormComponentLicense';
import ProjectPublicationNewFormName from '@features/ProjectPublicationNew/components/ProjectPublicationNewFormComponentName';
import ProjectPublicationNewFormReadMe from '@features/ProjectPublicationNew/components/ProjectPublicationNewFormComponentReadMe';
import ProjectPublicationNewFormTags from '@features/ProjectPublicationNew/components/ProjectPublicationNewFormComponentTags';
import Pub2FieldsEditor from '@features/ProjectPublication/components/Pub2FieldsEditor';

function ProjectPublicationNewFormComponents({
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldValue,
    values,
    errors,
    touched,
}: FormikProps<IPublication>) {
    const updateTags = useCallback(
        (tags: string[]) => {
            setFieldValue('tags', tags);
        },
        [setFieldValue]
    );

    const updateAuthors = useCallback(
        (authors: string[]) => {
            setFieldValue('authors', authors);
        },
        [setFieldValue]
    );

    const updateContributors = useCallback(
        (authors: string[]) => {
            setFieldValue('contributors', authors);
        },
        [setFieldValue]
    );

    const updateFundings = useCallback(
        (fundings: IFunding[]) => {
            setFieldValue('fundings', fundings);
        },
        [setFieldValue]
    );

    return (
        <form onSubmit={handleSubmit}>
            <Box py="4">
                <Box mb="8" bgColor="currBgColor" borderRadius="md">
                    <ProjectPublicationNewFormName
                        value={values.name || ''}
                        onBlur={handleBlur}
                        isInvalid={!!touched.name && !!errors.name}
                        errorMessage={errors.name}
                        onChange={handleChange}
                    />
                </Box>

                <Box mb="8" bgColor="currBgColor" borderRadius="md">
                    <ProjectPublicationNewFormDescription
                        value={values.desc || ''}
                        onBlur={handleBlur}
                        isInvalid={!!touched.desc && !!errors.desc}
                        errorMessage={errors.desc}
                        onChange={handleChange}
                    />
                </Box>

                <Box mb="8" bgColor="currBgColor" borderRadius="md" w="100%">
                    <ProjectPublicationNewFormAuthors
                        onChange={updateAuthors}
                        value={values.authors || []}
                        isInvalid={!!errors.authors}
                        errorMessage={errors.authors}
                    />
                </Box>

                <Box mb="8" bgColor="currBgColor" borderRadius="md" w="100%">
                    <ProjectPublicationNewFormComponentContributors
                        onChange={updateContributors}
                        value={values.contributors || []}
                    />
                </Box>

                <Box mb="8" bgColor="currBgColor" borderRadius="md">
                    <ProjectPublicationNewFormComponentFundingSources
                        onChange={updateFundings}
                        value={values.fundings || []}
                    />
                </Box>

                <Box mb="8" bgColor="currBgColor" borderRadius="md">
                    <ProjectPublicationNewFormReadMe onChange={handleChange} value={values.readme || ''} />
                </Box>

                <Box mb="8" bgColor="currBgColor" borderRadius="md">
                    <ProjectPublicationNewFormTags value={values.tags || []} onChange={updateTags} />
                </Box>

                <Box mb="8" bgColor="currBgColor" borderRadius="md">
                    <ProjectPublicationNewFormLicense
                        value={values.license || ''}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        isInvalid={!!touched.license && !!errors.license}
                        errorMessage={errors.license}
                    />
                </Box>

                <Box mb="8" bgColor="currBgColor" borderRadius="md" p="4">
                    <Pub2FieldsEditor
                        publication={values}
                        onPublicationChange={(nextPublication) => {
                            setFieldValue('slug', nextPublication.slug || '');
                            setFieldValue('bannerImage', nextPublication.bannerImage || '');
                            setFieldValue('heroGradient', nextPublication.heroGradient || 'ocean');
                            setFieldValue('groups', nextPublication.groups || []);
                        }}
                    />
                </Box>
            </Box>

            <Box position="sticky" w="100%" bottom={0} bgColor="currBgColor" zIndex={999}>
                <Box py="4" width="100%" display="flex" justifyContent="space-between">
                    <Button colorScheme="red" w="220px">
                        Cancel
                    </Button>
                    <Box display="flex" alignItems="center">
                        <Text mr="4" fontSize="sm" color="warning">
                            <Icon mr="2" fontSize="large">
                                <WarningIcon />
                            </Icon>
                            A publication cannot be removed once created!
                        </Text>

                        <Button type="submit" colorScheme="primary" w="220px">
                            Create
                        </Button>
                    </Box>
                </Box>
            </Box>
        </form>
    );
}

export default ProjectPublicationNewFormComponents;
