import { EBrainlifeServiceName } from '@/models/Instance.model';

export const isSecondaryTaskServiceName = (taskServiceName: string) => {
    return (
        taskServiceName.startsWith(EBrainlifeServiceName.STARTSWITHVALIDATORSTR) ||
        taskServiceName === EBrainlifeServiceName.BRAINLIFEAPPARCHIVE ||
        taskServiceName === EBrainlifeServiceName.BRAINLIFEAPPARCHIVESECONDARY
    );
};
