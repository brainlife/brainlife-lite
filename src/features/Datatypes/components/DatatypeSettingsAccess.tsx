import { EditFormField } from '@/components/EditForm/EditFormField';
import EditFormSection from '@/components/EditForm/EditFormSection';
import ProjectUsersEditor from '@/features/Project/components/ProjectUsersEditor';
import { DatatypeEditApi } from '@/features/Datatypes/hooks/useDatatypeEdit';

function DatatypeSettingsAccess({ editForm }: { editForm: DatatypeEditApi }) {
    const { draft, addAdmin, removeAdmin } = editForm;

    return (
        <EditFormSection title="Access" description="Users who can update this datatype.">
            <EditFormField label="Administrators" helperText="Users who can update the datatype." required>
                <ProjectUsersEditor
                    role="admins"
                    userIds={draft.admins}
                    onAddUser={addAdmin}
                    onRemoveUser={removeAdmin}
                />
            </EditFormField>
        </EditFormSection>
    );
}

export default DatatypeSettingsAccess;
