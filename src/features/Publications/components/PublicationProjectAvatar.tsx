import { IProject } from '@/domains/project/Project.model';
import { Avatar, AvatarProps } from '@mui/material';
import { Library } from 'lucide-react';

type PublicationProjectAvatarProps = {
    project?: IProject;
} & AvatarProps;

function PublicationProjectAvatar({ project, src, alt, children, ...rest }: PublicationProjectAvatarProps) {
    const avatarSrc = src ?? project?.avatar;
    const avatarAlt = alt ?? project?.name ?? 'Project';

    return (
        <Avatar src={avatarSrc} alt={avatarAlt} {...rest}>
            {children ?? <Library size={20} />}
        </Avatar>
    );
}

export default PublicationProjectAvatar;
