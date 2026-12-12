import EditFormSection from '@/components/Layout/EditFormSection';
import PageSection from '@/components/Layout/PageSection';
import UsersSelector from '@/components/selectors/UsersSelector';
import { DatatypeEditApi } from '@/features/Datatypes/hooks/useDatatypeEdit';
import { userQueries } from '@/domains/user/userQueries';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

function DatatypeSettingsAccess({ editForm }: { editForm: DatatypeEditApi }) {
    const { draft, updateDraft } = editForm;
    const { data: usersData, isLoading: isLoadingUsers } = useQuery({
        ...userQueries.byIds.ids(draft.admins, false),
        placeholderData: keepPreviousData,
    });
    const selectedAdmins = useMemo(() => {
        const adminIdSet = new Set(draft.admins);
        return (usersData?.profiles ?? []).filter((user) => user.sub != null && adminIdSet.has(String(user.sub)));
    }, [draft.admins, usersData?.profiles]);

    return (
        <EditFormSection
            title="Administrators"
            description="Users who can update this datatype. At least one admin is required."
            showDivider={false}
        >
            <PageSection>
                <UsersSelector
                    size="medium"
                    placeholder="add admins..."
                    isLoading={isLoadingUsers}
                    selectedUsers={selectedAdmins}
                    onSelectedUsersChange={(users) =>
                        updateDraft({
                            admins: users.flatMap((user) => (user.sub != null ? [String(user.sub)] : [])),
                        })
                    }
                />
            </PageSection>
        </EditFormSection>
    );
}

export default DatatypeSettingsAccess;
