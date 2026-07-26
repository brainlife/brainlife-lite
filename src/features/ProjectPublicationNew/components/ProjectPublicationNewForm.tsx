import { Formik } from 'formik';
import { useState } from 'react';
import { IFunding, IPublication } from '@models/Publication.model';
import ProjectPublicationNewFormComponents from '@features/ProjectPublicationNew/components/ProjectPublicationNewFormComponents';
import ProjectPublicationNewFormModal from '@features/ProjectPublicationNew/components/ProjectPublicationNewFormModal';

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
    const [formValues, setFormValues] = useState<IPublication>();
    const [showModal, setShowModal] = useState(false);

    const handleSubmit = (values: IPublication) => {
        setFormValues(values);
        setShowModal(true);
    };

    return (
        <>
            <ProjectPublicationNewFormModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                formValues={formValues}
            />
            <Formik<IPublication>
                initialValues={{
                    _id: undefined,
                    name: '',
                    desc: '',
                    license: 'ccby.40',
                    fundings: [] as IFunding[],
                    tags: [] as string[],
                    ontologyTopics: [],
                    authors: userSub ? [userSub] : [],
                    contributors: [] as string[],
                    readme: '',
                }}
                validate={newPublicationValidationFunction}
                onSubmit={handleSubmit}
            >
                {(props) => <ProjectPublicationNewFormComponents {...props} />}
            </Formik>
        </>
    );
}

export default ProjectPublicationNewForm;
