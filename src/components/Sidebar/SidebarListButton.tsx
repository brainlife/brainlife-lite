import { Box, Button, ButtonOwnProps, ButtonProps, Tooltip, Typography } from '@mui/material';
import { MouseEventHandler } from 'react';
import { Link } from 'react-router-dom';
import { ISidebarItem } from './Sidebar.types';

function ButtonThatAcceptsReactRouterDomLink(
    props: ButtonProps<'link', { component: typeof Link; to: string | undefined }>
) {
    return <Button {...props} />;
}

function SidebarListButton({
    selected,
    expanded = true,
    icon,
    name,
    description,
    path,
    ...props
}: ButtonOwnProps & {
    expanded?: boolean;
    selected?: boolean;
    onClick?: MouseEventHandler<HTMLButtonElement | HTMLLinkElement>;
} & Omit<ISidebarItem, 'allowedRoles' | 'matchPath' | 'buttonProps'>) {
    if (!expanded) {
        return (
            <Tooltip title={name} placement="right">
                <Box>
                    <ButtonThatAcceptsReactRouterDomLink
                        {...props}
                        variant="text"
                        component={Link}
                        to={path}
                        sx={{
                            ':hover': {
                                bgcolor: 'rgba(255, 255, 255, 0.1)',
                            },
                            color: 'white',
                            py: 2,
                            bgcolor: selected ? 'rgba(255, 255, 255, 0.26)' : 'initial',
                            ...props.sx,
                        }}
                        style={{
                            minWidth: 0,
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            height: '100%',
                            borderRadius: 0,
                        }}
                    >
                        <Box>{icon}</Box>
                    </ButtonThatAcceptsReactRouterDomLink>
                </Box>
            </Tooltip>
        );
    }

    return (
        <ButtonThatAcceptsReactRouterDomLink
            {...props}
            variant="text"
            component={Link}
            to={path}
            sx={{
                ':hover': {
                    bgcolor: 'rgba(255, 255, 255, 0.1)',
                },
                color: 'white',
                py: 1,
                px: 2,
                bgcolor: selected ? 'rgba(255, 255, 255, 0.26)' : 'initial',
                ...props.sx,
            }}
            style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'start',
                alignItems: 'center',
                height: '100%',
                borderRadius: 0,
            }}
        >
            <Box sx={{ mr: 2 }}>{icon}</Box>
            <Box display="flex" flexDirection="column">
                <Typography variant="body1" style={{ textTransform: 'none', color: 'inherit' }}>
                    {name}
                </Typography>
                {description && (
                    <Typography variant="caption" style={{ textTransform: 'none', color: 'inherit' }}>
                        {description}
                    </Typography>
                )}
            </Box>
        </ButtonThatAcceptsReactRouterDomLink>
    );
}

export default SidebarListButton;
