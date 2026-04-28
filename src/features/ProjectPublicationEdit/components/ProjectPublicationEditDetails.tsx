import { Box, Text, Link as ChakraLink } from '@chakra-ui/react';
import ProjectPublicationEditDetailsAuthors from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsAuthors';
import ProjectPublicationEditDetailsContributors from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsContributors';
import ProjectPublicationEditDetailsDescription from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsDescription';
import ProjectPublicationEditDetailsFundingSources from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsFundingSources';
import ProjectPublicationEditDetailsLicense from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsLicense';
import ProjectPublicationDetailsEditTags from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsTags';
import ProjectPublicationEditDetailsTitle from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsTitle';
import ProjectPublicationEditDetailsReadMe from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsReadMe';
import ProjectPublicationEditDetailsPub2 from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsPub2';
import { Link } from 'react-router-dom';

interface SectionProps {
    title: string;
    description?: React.ReactNode;
    children: React.ReactNode;
}

function FormSection({ title, description, children }: SectionProps) {
    return (
        <section className="form-section">
            <header className="form-section-title">
                <span className="form-section-title-text">{title}</span>
                {description && <span className="form-section-description">{description}</span>}
            </header>
            <div className="form-section-body">{children}</div>
        </section>
    );
}

interface FormRowProps {
    label?: string;
    help?: React.ReactNode;
    required?: boolean;
    description?: React.ReactNode;
    children: React.ReactNode;
}

function FormRow({ label, help, required, description, children }: FormRowProps) {
    return (
        <Box className="form-group-row">
            <div className="form-group-label-col">
                {label && (
                    <div className="form-row-label">
                        {label}
                        {required && (
                            <span className="form-row-required" aria-hidden="true">
                                {' *'}
                            </span>
                        )}
                    </div>
                )}
                {description && <div className="form-row-description">{description}</div>}
            </div>
            <div className="form-group-control-col">
                {children}
                {help && <div className="form-row-help">{help}</div>}
            </div>
        </Box>
    );
}

function ProjectPublicationEditDetails() {
    return (
        <>
            <FormSection
                title="Basic information"
                description="The core identity of your publication shown at the top of the public page."
            >
                <FormRow label="Title" required description="Headline shown on the publication page.">
                    <ProjectPublicationEditDetailsTitle />
                </FormRow>

                <FormRow label="Subtitle" required description="A short one-line description; keep it concise.">
                    <ProjectPublicationEditDetailsDescription />
                </FormRow>

                <FormRow label="Topics / tags" description="Tags help others discover this publication.">
                    <ProjectPublicationDetailsEditTags />
                </FormRow>
            </FormSection>

            <FormSection
                title="Authors & contributors"
                description="People credited at the top level of the publication. Per-group authors are configured below in Groups & data."
            >
                <FormRow label="Authors" required>
                    <ProjectPublicationEditDetailsAuthors />
                </FormRow>

                <FormRow label="Contributors">
                    <ProjectPublicationEditDetailsContributors />
                </FormRow>
            </FormSection>

            <FormSection
                title="Description"
                description="Long-form details displayed on the publication's overview tab."
            >
                <FormRow
                    label="ReadMe"
                    help={
                        <Text fontSize="sm" color="muted">
                            Supports{' '}
                            <ChakraLink
                                color="primary"
                                as={Link}
                                to="https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax"
                                target="_blank"
                            >
                                GitHub-flavoured markdown
                            </ChakraLink>
                            .
                        </Text>
                    }
                >
                    <ProjectPublicationEditDetailsReadMe />
                </FormRow>
            </FormSection>

            <FormSection title="Licensing & funding" description="Provenance and reuse metadata for this publication.">
                <FormRow label="License" description="Determines how others may reuse the published data.">
                    <ProjectPublicationEditDetailsLicense />
                </FormRow>

                <FormRow label="Funding sources" description="Grants, awards, or sponsors that supported this work.">
                    <ProjectPublicationEditDetailsFundingSources />
                </FormRow>
            </FormSection>

            <FormSection
                title="Visibility & branding"
                description="Public URL, banner image, and hero colour shown on the publication page."
            >
                <ProjectPublicationEditDetailsPub2 section="hero" />
            </FormSection>

            <FormSection
                title="Groups & data"
                description="Each group becomes a dataset tab on the public page. Configure subjects, viewers, visualizations, and per-group authors here. Admin-only S3 fields are visible to brainlife admins."
            >
                <ProjectPublicationEditDetailsPub2 section="groups" />
            </FormSection>
        </>
    );
}

export default ProjectPublicationEditDetails;
