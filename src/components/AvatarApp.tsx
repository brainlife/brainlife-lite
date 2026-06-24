import { Avatar, AvatarProps } from '@mui/material';

type AvatarAppProps = {
    avatar?: string;
    appId: string;
} & AvatarProps;

function AvatarApp({ avatar, appId, src, ...rest }: AvatarAppProps) {
    return <Avatar src={src ?? avatar ?? `//robohash.org/${appId}.png`} {...rest} />;
}

export default AvatarApp;
