import { Avatar, AvatarProps } from '@mui/material';

function AvatarBrainlife<T extends { _id?: string; avatar?: string }>(props: T & { avatarProps?: AvatarProps }) {
    return <Avatar src={props.avatar ?? `//robohash.org/${props?._id ?? ''}.png`} {...props.avatarProps} />;
}

export default AvatarBrainlife;
