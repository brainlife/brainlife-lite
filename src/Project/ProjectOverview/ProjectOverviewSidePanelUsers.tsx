import { SkeletonCircle } from '@chakra-ui/react';
import { LucideAlertCircle } from 'lucide-react';
import TooltipAvatar from '../../components/TooltipAvatar';
import useGetUserById from '../../hooks/useGetUsersByIds';

function ProjectOverviewSidePanelUser({ userId }: { userId: string }) {
    const { data, isLoading, isError } = useGetUserById(userId);
    if (isLoading) {
        return <SkeletonCircle />;
    }

    if (isError) {
        return <LucideAlertCircle color="red" />;
    }

    return <TooltipAvatar size="xs" margin="2px" tooltipTitle={data?.fullname || ''} name={data?.fullname} />;
}

export default ProjectOverviewSidePanelUser;
