import { IAvatarProfileUser } from '@/components/Avatar/AvatarProfile';
import CatalogLayout from '@/components/Layout/CatalogLayout';
import { formatResultCount } from '@/components/Layout/formatResultCount';
import PageSectionList from '@/components/Layout/PageSectionList';
import { userQueries } from '@/domains/user/userQueries';
import { IDataType } from '@/domains/app/App.model';
import { Alert } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ReactNode, useMemo } from 'react';
import useDatatypesFilter from '../hooks/useDatatypesFilter';
import DatatypeListItem from './DatatypeListItem';
import DatatypesFilters from './DatatypesFilters';
import DatatypesPageSkeleton from './DatatypesPageSkeleton';
import PopularDatatypes from './PopularDatatypes';

type DatatypesListViewProps = {
    title: string;
    description: string;
    datatypes: IDataType[];
    isLoading: boolean;
    isError: boolean;
    emptyListMessage: string;
    headerAction?: ReactNode;
    showPopular?: boolean;
};

function DatatypesListView({
    title,
    description,
    datatypes,
    isLoading,
    isError,
    emptyListMessage,
    headerAction,
    showPopular = false,
}: DatatypesListViewProps) {
    const {
        nameSearch,
        setNameSearch,
        filterByValidation,
        setFilterByValidation,
        filterByJupyterNotebooks,
        setFilterByJupyterNotebooks,
        selectedUsers,
        setSelectedUsers,
        adminIds,
        sortedDatatypes,
        filteredDatatypes,
    } = useDatatypesFilter(datatypes);
    const {
        data: usersData,
        isLoading: isLoadingUsers,
        isError: isUsersError,
    } = useQuery(userQueries.byIds.ids(adminIds, false));
    const usersById = useMemo(() => {
        const usersById = new Map<string, IAvatarProfileUser>();

        for (const profile of usersData?.profiles ?? []) {
            const user = {
                fullname: profile.fullname,
                username: profile.username,
                email: profile.email,
                avatar: profile.avatar,
                bio: profile.profile?.public?.bio,
                institution: profile.profile?.public?.institution,
            };
            if (profile.sub != null) usersById.set(String(profile.sub), user);
            if (profile._id) usersById.set(profile._id, user);
        }

        return usersById;
    }, [usersData?.profiles]);

    const hasActiveDatatypeFilters =
        nameSearch.trim().length > 0 || filterByValidation || filterByJupyterNotebooks || selectedUsers.length > 0;
    return (
        <CatalogLayout
            title={title}
            description={description}
            action={headerAction}
            error={
                isError
                    ? 'There was an error loading datatypes. Please refresh the page or try again later.'
                    : undefined
            }
            filters={
                <DatatypesFilters
                    nameSearch={nameSearch}
                    setNameSearch={setNameSearch}
                    selectedUsers={selectedUsers}
                    setSelectedUsers={setSelectedUsers}
                    adminIds={adminIds}
                    filterByValidation={filterByValidation}
                    setFilterByValidation={setFilterByValidation}
                    filterByJupyterNotebooks={filterByJupyterNotebooks}
                    setFilterByJupyterNotebooks={setFilterByJupyterNotebooks}
                />
            }
            extras={showPopular && !hasActiveDatatypeFilters ? <PopularDatatypes /> : null}
            countLabel={formatResultCount(filteredDatatypes.length, sortedDatatypes.length, 'datatype')}
        >
            {isLoading && <DatatypesPageSkeleton />}
            {!isLoading && filteredDatatypes.length === 0 && (
                <Alert severity="info">
                    {sortedDatatypes.length === 0 ? emptyListMessage : 'No datatypes match your search or filters.'}
                </Alert>
            )}
            {!isLoading && filteredDatatypes.length > 0 && (
                <PageSectionList>
                    {filteredDatatypes.map((datatype) => (
                        <DatatypeListItem
                            key={datatype._id}
                            datatype={datatype}
                            maintainers={[...new Set(datatype.admins ?? [])].filter(Boolean).map((id) => ({
                                id,
                                user: usersById.get(id),
                            }))}
                            isLoadingUsers={isLoadingUsers}
                            isUsersError={isUsersError}
                        />
                    ))}
                </PageSectionList>
            )}
        </CatalogLayout>
    );
}

export default DatatypesListView;
