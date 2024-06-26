import { Formik } from 'formik';
import { IPublication } from '../../models/Publication.model';
import ProjectPublicationNewFormComponents from './ProjectPublicationNewFormComponents';
import useCreatePublication from '../../hooks/useCreatePublication';
import { useToast } from '@chakra-ui/react';
import { useNavigate, useParams } from 'react-router-dom';

const newPublicationValidationFunction = (values: IPublication) => {
    const errors: {
        [K in keyof IPublication]: string;
    } = {};
    if (!values.name) {
        errors.name = 'Name is required';
    }
    if (!values.desc) {
        errors.desc = 'Description is required';
    }
    if (!values.license) {
        errors.license = 'License is required';
    }
    if (!values.authors || values.authors.length === 0) {
        errors.authors = 'At least one author is required';
    }
    if (values.fundings && values.fundings.length > 0) {
        if (values.fundings.some((funding) => !funding.funder || !funding.id)) {
            errors.fundings = 'Both funding source and ID is required';
        }
    }
    return errors;
};

function ProjectPublicationNewForm({ userSub }: { userSub: string }) {
    const { projectId } = useParams<{ projectId: string }>();
    const toast = useToast();
    const { mutate } = useCreatePublication();
    const navigate = useNavigate();
    const handleSubmit = (publication: IPublication) => {
        if (!projectId) return;

        mutate(
            { ...publication, project: projectId },
            {
                onSuccess: (res) => {
                    toast({
                        status: 'success',
                        title: 'Publication created successfully',
                        position: 'top-right',
                        isClosable: true,
                    });
                    navigate(`/projects/${projectId}/publications/${res.data._id}`);
                },
                onError: () => {
                    toast({
                        status: 'error',
                        title: 'There was an error creating the publication',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
            }
        );
    };

    return (
        <Formik
            initialValues={{
                _id: undefined,
                name: '',
                desc: '',
                license: 'ccby.40',
                fundings: [],
                tags: [] as string[],
                authors: userSub ? [userSub] : [],
                contributors: [],
                readme: '',
            }}
            validate={newPublicationValidationFunction}
            onSubmit={handleSubmit}
        >
            {(props) => <ProjectPublicationNewFormComponents {...props} />}
        </Formik>
    );
}

export default ProjectPublicationNewForm;
