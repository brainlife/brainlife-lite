import { Box, ButtonOwnProps, Tooltip, Typography } from '@mui/material';
import { MouseEventHandler } from 'react';
import { Link } from 'react-router-dom';
import { ISidenavItem } from './Sidenav.types';
import ButtonThatAcceptsReactRouterDomLink from '../ButtonThatAcceptsReactRouterDomLink';
import { SIDEBAR_WIDTH } from '@/App';

function SidenavListButton({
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
} & Omit<ISidenavItem, 'allowedRoles' | 'matchPath' | 'buttonProps'>) {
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
                        <Box display="flex" flexDirection="column" justifyContent="center" alignItems="center">
                            {icon}
                        </Box>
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
                width: `${SIDEBAR_WIDTH}px`,
                display: 'flex',
                justifyContent: 'start',
                alignItems: 'center',
                height: '100%',
                borderRadius: 0,
            }}
        >
            <Box display="flex" alignItems="center" sx={{ mr: 2 }}>
                {icon}
            </Box>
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

export default SidenavListButton;
