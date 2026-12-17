import { Button, IconButton, Paper, Stack, TextField, Typography } from '@mui/material';
import { Plus, Trash2 } from 'lucide-react';
import { updateAt } from './PublicationSettingsGroups.helpers';

interface MediaListField<Item> {
    key: keyof Item & string;
    placeholder: string;
}

interface PublicationSettingsGroupMediaListProps<Item> {
    title: string;
    description: string;
    items: Item[];
    fields: [MediaListField<Item>, MediaListField<Item>];
    rowAlignItems: 'stretch' | 'center' | 'flex-start';
    removeLabel: string;
    addLabel: string;
    emptyItem: Item;
    footerCaption?: string;
    onChange: (items: Item[]) => void;
}

function PublicationSettingsGroupMediaList<Item extends object>({
    title,
    description,
    items,
    fields,
    rowAlignItems,
    removeLabel,
    addLabel,
    emptyItem,
    footerCaption,
    onChange,
}: PublicationSettingsGroupMediaListProps<Item>) {
    if (items.length === 0) return null;

    const handleItemRemove = (itemIndex: number) => {
        const nextItems = [...items];
        nextItems.splice(itemIndex, 1);
        onChange(nextItems);
    };

    const handleFieldChange = (itemIndex: number, key: keyof Item & string, value: string) => {
        onChange(updateAt(items, itemIndex, { ...items[itemIndex], [key]: value }));
    };

    return (
        <Paper elevation={0} sx={{ mt: 4, backgroundColor: 'surfaceMuted', padding: 2 }}>
            <Typography fontWeight={600} sx={{ mb: 2 }}>
                {title}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                {description}
            </Typography>
            {items.map((item, itemIndex) => (
                <Paper key={itemIndex} elevation={0} sx={{ backgroundColor: 'background.paper', padding: 2, mb: 2 }}>
                    <IconButton
                        aria-label={removeLabel}
                        size="small"
                        color="error"
                        onClick={() => handleItemRemove(itemIndex)}
                        sx={{ display: 'flex', width: 'fit-content', ml: 'auto', mt: -1, mr: -1 }}
                    >
                        <Trash2 size={16} />
                    </IconButton>
                    <Stack direction="row" spacing={2} alignItems={rowAlignItems}>
                        {fields.map((field) => (
                            <TextField
                                key={field.key}
                                size="small"
                                value={(item[field.key] as string | undefined) || ''}
                                placeholder={field.placeholder}
                                onChange={(e) => handleFieldChange(itemIndex, field.key, e.target.value)}
                                sx={{ flex: 1, minWidth: 0 }}
                            />
                        ))}
                    </Stack>
                </Paper>
            ))}
            <Button
                size="small"
                variant="outlined"
                startIcon={<Plus size={16} />}
                onClick={() => onChange([...items, { ...emptyItem }])}
            >
                {addLabel}
            </Button>
            {footerCaption && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                    {footerCaption}
                </Typography>
            )}
        </Paper>
    );
}

export default PublicationSettingsGroupMediaList;
