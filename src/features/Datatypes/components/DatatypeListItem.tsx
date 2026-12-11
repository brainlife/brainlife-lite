import AvatarGroup from '@/components/Avatar/AvatarGroup';
import { IAvatarProfileUser } from '@/components/Avatar/AvatarProfile';
import DatatypeNext from '@/components/DatatypeNext';
import PageSectionListItem from '@/components/Layout/PageSectionListItem';
import { IDataType } from '@/domains/app/App.model';
import { Stack, Typography } from '@mui/material';

function DatatypeListItem({
    datatype,
    maintainers,
    isLoadingUsers,
    isUsersError,
}: {
    datatype: IDataType;
    maintainers: { id: string; user?: IAvatarProfileUser }[];
    isLoadingUsers: boolean;
    isUsersError: boolean;
}) {
    return (
        <PageSectionListItem to={datatype._id ? `/datatypes/${datatype._id}` : undefined}>
            <Stack sx={{ minWidth: 0 }}>
                <DatatypeNext
                    name={datatype.name || ''}
                    useShortName
                    datatypeTags={[]}
                    annotations={[]}
                    size="md"
                    supportsGroupAnalysis={datatype.groupAnalysis ?? false}
                    supportsValidation={!!datatype.validator}
                />

                {datatype.desc && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>
                        {datatype.desc}
                    </Typography>
                )}

                <AvatarGroup users={maintainers} isLoading={isLoadingUsers} isError={isUsersError} />
            </Stack>
        </PageSectionListItem>
    );
}

export default DatatypeListItem;
