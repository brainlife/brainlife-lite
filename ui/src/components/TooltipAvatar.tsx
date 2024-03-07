import { Avatar, AvatarProps, Tooltip } from '@chakra-ui/react';

function TooltipAvatar(props: AvatarProps & { tooltipTitle: string }) {
    const { tooltipTitle, ...everythingElse } = props;

    return (
        <Tooltip label={<>{tooltipTitle}</>}>
            <Avatar {...everythingElse} />
        </Tooltip>
    );
}

export default TooltipAvatar;
