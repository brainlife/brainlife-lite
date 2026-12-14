import { Breadcrumbs, Link, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { TrailItem } from '@/domains/organization/organizationPath';
import { LevelIcon } from './OrganizationLevel';

/** Organizations › center › lab › project › …, each level with its icon; levels without a path are plain names. */
function OrganizationTrail({ items, label = 'Where you are' }: { items: TrailItem[]; label?: string }) {
    return (
        <Breadcrumbs aria-label={label} sx={{ typography: 'body2' }}>
            {items.map((item, index) => {
                const content = (
                    <Stack direction="row" spacing={0.5} alignItems="center" component="span">
                        {item.kind ? <LevelIcon kind={item.kind} /> : null}
                        <span>{item.name}</span>
                    </Stack>
                );
                const current = index === items.length - 1;
                return item.path ? (
                    <Link key={index} component={RouterLink} to={item.path} underline="hover">
                        {content}
                    </Link>
                ) : (
                    <Typography
                        key={index}
                        variant="body2"
                        color={current ? 'text.primary' : 'text.secondary'}
                        aria-current={current ? 'page' : undefined}
                    >
                        {content}
                    </Typography>
                );
            })}
        </Breadcrumbs>
    );
}

export default OrganizationTrail;
