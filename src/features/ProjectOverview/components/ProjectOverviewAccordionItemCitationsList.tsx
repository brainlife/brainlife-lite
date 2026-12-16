import ExpandableText from '@/ui/ExpandableText';
import { Box, List, ListItem, Skeleton, Stack, Typography } from '@mui/material';
import { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

export type ProjectOverviewCitationListItem = {
    key: string;
    name: string;
    href?: string;
    avatar: ReactNode;
    desc?: string;
    copyAction: ReactNode;
};

function ProjectOverviewAccordionItemCitationsList({
    title,
    emptyLabel,
    items,
    isLoading = false,
    isError = false,
    errorLabel = 'There was an error loading citations',
}: {
    title: string;
    emptyLabel: string;
    items: ProjectOverviewCitationListItem[];
    isLoading?: boolean;
    isError?: boolean;
    errorLabel?: string;
}) {
    return (
        <Stack spacing={1}>
            <Typography variant="body2" color="text.secondary">
                {title}
            </Typography>

            {isLoading ? (
                <Skeleton variant="rounded" height={32} />
            ) : isError ? (
                <Typography variant="body2" color="error">
                    {errorLabel}
                </Typography>
            ) : items.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                    {emptyLabel}
                </Typography>
            ) : (
                <List disablePadding sx={{ ...sleekScrollbarSx, maxHeight: 180, overflow: 'auto' }}>
                    {items.map((item) => (
                        <Box key={item.key} sx={{ pb: 0.25, pr: 0.5 }}>
                            <ListItem
                                disableGutters
                                sx={{
                                    bgcolor: 'surfaceMuted',
                                    borderRadius: 1,
                                    alignItems: 'flex-start',
                                    gap: 1,
                                    px: 1,
                                    py: 0.25,
                                }}
                            >
                                <Box sx={{ flexShrink: 0, display: 'flex' }}>{item.avatar}</Box>
                                <Box sx={{ minWidth: 0, flex: 1 }}>
                                    {item.href ? (
                                        <Typography
                                            component={RouterLink}
                                            to={item.href}
                                            variant="body2"
                                            color="primary.main"
                                            sx={{
                                                display: 'block',
                                                textDecoration: 'none',
                                                wordBreak: 'break-word',
                                                '&:hover': { textDecoration: 'underline' },
                                            }}
                                        >
                                            {item.name}
                                        </Typography>
                                    ) : (
                                        <Typography
                                            variant="body2"
                                            color="primary.main"
                                            sx={{ wordBreak: 'break-word' }}
                                        >
                                            {item.name}
                                        </Typography>
                                    )}
                                    {item.desc ? (
                                        <ExpandableText variant="caption" color="text.secondary">
                                            {item.desc}
                                        </ExpandableText>
                                    ) : null}
                                </Box>
                                <Box sx={{ flexShrink: 0 }}>{item.copyAction}</Box>
                            </ListItem>
                        </Box>
                    ))}
                </List>
            )}
        </Stack>
    );
}

export default ProjectOverviewAccordionItemCitationsList;
