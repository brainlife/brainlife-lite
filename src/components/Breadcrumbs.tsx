import { BreadcrumbsProps, Link as MuiLink, Breadcrumbs as MuiBreadCrumbs, LinkProps, Typography } from '@mui/material';

import { Link } from 'react-router-dom';

export interface IBreadcrumbItem {
    name: string | undefined;
    onClick?: () => void;
    path?: string;
}

function LinkThatAcceptsReactRouterDomLink(
    props: LinkProps<'link', { component: typeof Link; to: string | undefined }>
) {
    return <MuiLink {...props} />;
}

function Breadcrumbs({ breadcrumbs, ...props }: { breadcrumbs: IBreadcrumbItem[] } & BreadcrumbsProps) {
    return (
        <MuiBreadCrumbs {...props}>
            {breadcrumbs.map((breadcrumb, index) => {
                const isLastItem = index === breadcrumbs.length - 1;

                if (isLastItem) {
                    return (
                        <Typography
                            key={index}
                            style={{
                                maxWidth: '200px',
                                overflow: 'hidden',
                                textWrap: 'nowrap',
                                textOverflow: 'ellipsis',
                                textTransform: 'capitalize',
                            }}
                        >
                            {breadcrumb.name}
                        </Typography>
                    );
                }

                return (
                    <LinkThatAcceptsReactRouterDomLink
                        key={index}
                        component={Link}
                        underline={isLastItem ? 'none' : 'hover'}
                        to={breadcrumb.onClick ? undefined : breadcrumb.path}
                        onClick={(event) => {
                            if (breadcrumb.onClick) {
                                event.preventDefault();
                                breadcrumb.onClick();
                            }
                        }}
                        style={{ textTransform: 'capitalize' }}
                        color={index === breadcrumbs.length - 1 ? 'secondary.dark' : 'primary.dark'}
                    >
                        {breadcrumb.name}
                    </LinkThatAcceptsReactRouterDomLink>
                );
            })}
        </MuiBreadCrumbs>
    );
}

export default Breadcrumbs;
