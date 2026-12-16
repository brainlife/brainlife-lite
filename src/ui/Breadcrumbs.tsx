import { BreadcrumbsProps, Link as MuiLink, Breadcrumbs as MuiBreadCrumbs, LinkProps, Typography } from '@mui/material';

import { Link } from 'react-router-dom';

export interface IBreadcrumbItem {
    name: string | undefined;
    onClick?: () => void;
    path?: string;
    state?: unknown;
}

function LinkThatAcceptsReactRouterDomLink(
    props: LinkProps<'link', { component: typeof Link; to: string | undefined; state?: unknown }>
) {
    return <MuiLink {...props} />;
}

function Breadcrumbs({
    breadcrumbs,
    keepCase = false,
    ...props
}: {
    breadcrumbs: IBreadcrumbItem[];
    /** show the names as written, not title-cased */
    keepCase?: boolean;
} & BreadcrumbsProps) {
    return (
        <MuiBreadCrumbs {...props}>
            {breadcrumbs.map((breadcrumb, index) => {
                const isLastItem = index === breadcrumbs.length - 1;

                if (isLastItem) {
                    return (
                        <Typography
                            key={index}
                            sx={{
                                maxWidth: {
                                    xs: '150px',
                                    lg: '400px',
                                },
                                overflow: 'hidden',
                                textWrap: 'nowrap',
                                textOverflow: 'ellipsis',
                                textTransform: keepCase ? 'none' : 'capitalize',
                            }}
                            color="primary"
                        >
                            {breadcrumb.name}
                        </Typography>
                    );
                }

                return (
                    <LinkThatAcceptsReactRouterDomLink
                        key={index}
                        component={Link}
                        underline="hover"
                        state={breadcrumb.state}
                        to={breadcrumb.onClick ? undefined : breadcrumb.path}
                        onClick={(event) => {
                            if (breadcrumb.onClick) {
                                event.preventDefault();
                                breadcrumb.onClick();
                            }
                        }}
                        sx={{ textTransform: keepCase ? 'none' : 'capitalize' }}
                        color="primary"
                    >
                        {breadcrumb.name}
                    </LinkThatAcceptsReactRouterDomLink>
                );
            })}
        </MuiBreadCrumbs>
    );
}

export default Breadcrumbs;
