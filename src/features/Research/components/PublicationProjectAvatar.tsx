import { IProject } from '@/models/Project.model';
import { Avatar, AvatarProps } from '@mui/material';

type PublicationProjectAvatarProps = {
    project?: IProject;
} & AvatarProps;

function PublicationProjectAvatar({ project, src, alt, children, ...rest }: PublicationProjectAvatarProps) {
    const avatarSrc = src ?? project?.avatar;
    const avatarAlt = alt ?? project?.name ?? 'Project';
    const fallbackInitial = (project?.name || 'P').charAt(0).toUpperCase();

    return (
        <Avatar src={avatarSrc} alt={avatarAlt} {...rest}>
            {children ?? fallbackInitial}
        </Avatar>
    );
}

export default PublicationProjectAvatar;
