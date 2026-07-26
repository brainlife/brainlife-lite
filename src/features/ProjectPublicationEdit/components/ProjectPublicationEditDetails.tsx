import { Box, Text, Link as ChakraLink } from '@chakra-ui/react';
import ProjectPublicationEditDetailsAuthors from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsAuthors';
import ProjectPublicationEditDetailsContributors from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsContributors';
import ProjectPublicationEditDetailsDescription from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsDescription';
import ProjectPublicationEditDetailsFundingSources from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsFundingSources';
import ProjectPublicationEditDetailsLicense from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsLicense';
import ProjectPublicationEditDetailsOntologyTopics from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsOntologyTopics';
import ProjectPublicationDetailsEditTags from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsTags';
import ProjectPublicationEditDetailsTitle from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsTitle';
import ProjectPublicationEditDetailsReadMe from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsReadMe';
import ProjectPublicationEditDetailsPub2 from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsPub2';
import { GroupEditorPanel } from '@features/ProjectPublication/components/Pub2FieldsEditor';
import { IPublication } from '@/models/Publication.model';
import { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface SectionProps {
    title: string;
    description?: ReactNode;
    children: ReactNode;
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
    help?: ReactNode;
    required?: boolean;
    description?: ReactNode;
    children: ReactNode;
}

export type PublicationEditorDetailsSection = 'publication' | 'appearance' | 'groups';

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

function ProjectPublicationEditDetails({
    section = 'publication',
    selectedGroupIndex,
    onSelectedGroupIndexChange,
    selectedGroupPanel,
    onSelectedGroupPanelChange,
    onGroupsChange,
    onDirtyChange,
}: {
    section?: PublicationEditorDetailsSection;
    selectedGroupIndex?: number;
    onSelectedGroupIndexChange?: (groupIndex: number) => void;
    selectedGroupPanel?: GroupEditorPanel;
    onSelectedGroupPanelChange?: (panel: GroupEditorPanel) => void;
    onGroupsChange?: (groups: NonNullable<IPublication['groups']>) => void;
    onDirtyChange?: (isDirty: boolean) => void;
}) {
    return (
        <>
            {section === 'publication' && (
                <>
                    <FormSection title="Basic information">
                        <FormRow label="Title" required>
                            <ProjectPublicationEditDetailsTitle />
                        </FormRow>

                        <FormRow label="Subtitle" required>
                            <ProjectPublicationEditDetailsDescription />
                        </FormRow>

                        <FormRow label="Free-text tags" description="Custom search keywords.">
                            <ProjectPublicationDetailsEditTags />
                        </FormRow>

                        <FormRow label="Topics & ontology tags" description="Standardized topics for discovery.">
                            <ProjectPublicationEditDetailsOntologyTopics />
                        </FormRow>
                    </FormSection>

                    <FormSection
                        title="Authors & contributors"
                        description="Publication-wide credits. Group-specific credits are under each group's People tab."
                    >
                        <FormRow label="Authors" required>
                            <ProjectPublicationEditDetailsAuthors />
                        </FormRow>

                        <FormRow label="Contributors">
                            <ProjectPublicationEditDetailsContributors />
                        </FormRow>
                    </FormSection>

                    <FormSection title="Detailed description">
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

                    <FormSection title="Licensing & funding">
                        <FormRow label="License">
                            <ProjectPublicationEditDetailsLicense />
                        </FormRow>

                        <FormRow label="Funding sources" description="Grants, awards, and sponsors.">
                            <ProjectPublicationEditDetailsFundingSources />
                        </FormRow>
                    </FormSection>
                </>
            )}

            {section === 'appearance' && (
                <FormSection title="URL & banner">
                    <ProjectPublicationEditDetailsPub2 section="hero" onDirtyChange={onDirtyChange} />
                </FormSection>
            )}

            {section === 'groups' && (
                <ProjectPublicationEditDetailsPub2
                    section="groups"
                    selectedGroupIndex={selectedGroupIndex}
                    onSelectedGroupIndexChange={onSelectedGroupIndexChange}
                    selectedGroupPanel={selectedGroupPanel}
                    onSelectedGroupPanelChange={onSelectedGroupPanelChange}
                    onGroupsChange={onGroupsChange}
                    onDirtyChange={onDirtyChange}
                />
            )}
        </>
    );
}

export default ProjectPublicationEditDetails;
