import { IDandiNamedType } from '@/domains/dandi/Dandi.model';
import { Box, Chip, Link, Typography } from '@mui/material';
import { ReactNode } from 'react';
import { dandiIdentifierHref } from './DANDIVersionSection.helpers';

export function VersionField({ label, children }: { label: string; children: ReactNode }) {
    if (children == null || children === false || children === '') return null;

    return (
        <Box>
            <Typography variant="caption" color="text.secondary">
                {label}
            </Typography>
            <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                {children}
            </Typography>
        </Box>
    );
}

export function ChipField({ label, children }: { label: string; children: ReactNode }) {
    return (
        <Box>
            <Typography variant="caption" color="text.secondary">
                {label}
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 0.5 }}>{children}</Box>
        </Box>
    );
}

export function TermChip({ label, href }: { label: string; href?: string }) {
    return (
        <Chip
            size="small"
            label={label}
            variant="outlined"
            {...(href
                ? {
                      component: Link,
                      href,
                      target: '_blank',
                      rel: 'noreferrer',
                      clickable: true,
                  }
                : {})}
            sx={{
                borderRadius: '4px',
                height: 'auto',
                '& .MuiChip-label': { whiteSpace: 'normal' },
            }}
        />
    );
}

export function NamedTypeChips({ items }: { items?: IDandiNamedType[] }) {
    if (!items?.length) return null;

    return items.map((item, index) => (
        <TermChip key={`${item.name}-${index}`} label={item.name} href={dandiIdentifierHref(item.identifier)} />
    ));
}
