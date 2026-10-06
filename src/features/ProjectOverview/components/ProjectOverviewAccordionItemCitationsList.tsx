import { List, ListItem, ListItemAvatar, ListItemText, Skeleton, Stack, Typography } from '@mui/material';
import { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router-dom';

export type ProjectOverviewCitationListItem = {
    key: string;
    name: string;
    href?: string;
    avatar: ReactNode;
    desc?: ReactNode;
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
            <Typography variant="subtitle2" color="text.secondary">
                {title}
            </Typography>

            {isLoading ? (
                <Skeleton variant="rounded" height={72} />
            ) : isError ? (
                <Typography variant="body2" color="error">
                    {errorLabel}
                </Typography>
            ) : items.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                    {emptyLabel}
                </Typography>
            ) : (
                <List
                    disablePadding
                    dense
                    sx={{
                        maxHeight: 300,
                        overflow: 'auto',
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 1,
                    }}
                >
                    {items.map((item, index) => (
                        <ListItem
                            key={item.key}
                            alignItems="flex-start"
                            divider={index < items.length - 1}
                            secondaryAction={item.copyAction}
                            sx={{ pr: 7 }}
                        >
                            <ListItemAvatar sx={{ minWidth: 48, mt: 0 }}>{item.avatar}</ListItemAvatar>
                            <ListItemText
                                primary={
                                    item.href ? (
                                        <Typography
                                            component={RouterLink}
                                            to={item.href}
                                            variant="body2"
                                            fontWeight={600}
                                            color="text.primary"
                                            sx={{ textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                                        >
                                            {item.name}
                                        </Typography>
                                    ) : (
                                        <Typography variant="body2" fontWeight={600}>
                                            {item.name}
                                        </Typography>
                                    )
                                }
                                secondary={item.desc}
                                slotProps={{
                                    secondary: {
                                        component: 'div',
                                        sx: { mt: 0.5 },
                                    },
                                }}
                            />
                        </ListItem>
                    ))}
                </List>
            )}
        </Stack>
    );
}

export default ProjectOverviewAccordionItemCitationsList;
