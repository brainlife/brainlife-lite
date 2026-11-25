import { SkaiIcon } from '@/components/SkaiIcon';
import { useAuth } from '@/contexts/AuthContext';
import { SkaiLocationState } from '@/features/Assistant/contexts/AssistantContext.types';
import { assistantQueries } from '@/features/Assistant/hooks/assistantQueries';
import { flattenUserProjects } from '@/features/Hub/Hub.helpers';
import { projectQueries } from '@/hooks/projectQueries';
import {
    Box,
    Dialog,
    InputAdornment,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    ListSubheader,
    TextField,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { FolderOpen, MessageSquare, Search } from 'lucide-react';
import { KeyboardEvent, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { PaletteItem, paletteItems } from './CommandPalette.helpers';

const GROUP_TITLES: Record<PaletteItem['kind'], string | null> = {
    ask: null,
    project: 'Your projects',
    conversation: 'SKAI conversations',
};

/** ⌘K / Ctrl+K anywhere: ask SKAI, or jump to one of your projects or SKAI conversations. */
function CommandPalette() {
    const { auth } = useAuth();
    const sub = auth?.payload?.sub?.toString();
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [active, setActive] = useState(0);
    const navigate = useNavigate();
    const { data: projectBuckets } = useQuery({ ...projectQueries.list.userProjects(sub), enabled: open && !!sub });
    const { data: sessions = [] } = useQuery({ ...assistantQueries.sessions(), enabled: open && !!sub });

    useEffect(() => {
        const onKeyDown = (event: globalThis.KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                setOpen((wasOpen) => !wasOpen);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    const items = useMemo(() => {
        const recent = [...sessions].sort(
            (a, b) => new Date(b.updatedAt ?? 0).valueOf() - new Date(a.updatedAt ?? 0).valueOf()
        );
        return paletteItems(query, flattenUserProjects(projectBuckets), recent);
    }, [query, projectBuckets, sessions]);

    const close = () => {
        setOpen(false);
        setQuery('');
        setActive(0);
    };

    const choose = (item: PaletteItem | undefined) => {
        if (!item) return;
        close();
        if (item.kind === 'ask') {
            navigate('/skai', { state: { id: uuidv4(), prompt: item.prompt } satisfies SkaiLocationState });
        } else {
            navigate(item.to);
        }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            const step = event.key === 'ArrowDown' ? 1 : -1;
            setActive((index) => (items.length ? (index + step + items.length) % items.length : 0));
        } else if (event.key === 'Enter') {
            event.preventDefault();
            choose(items[active]);
        }
    };

    if (!sub) return null;

    return (
        <Dialog
            open={open}
            onClose={close}
            fullWidth
            maxWidth="sm"
            slotProps={{ paper: { sx: { alignSelf: 'flex-start', mt: '12vh' } } }}
        >
            <TextField
                autoFocus
                fullWidth
                placeholder="Ask SKAI, or find a project or conversation"
                value={query}
                onChange={(event) => {
                    setQuery(event.target.value);
                    setActive(0);
                }}
                onKeyDown={handleKeyDown}
                slotProps={{
                    htmlInput: { 'aria-label': 'Search or ask SKAI' },
                    input: {
                        startAdornment: (
                            <InputAdornment position="start">
                                <Search size={18} />
                            </InputAdornment>
                        ),
                    },
                }}
                sx={{ '& fieldset': { border: 0 } }}
            />
            {items.length > 0 && (
                <List dense sx={{ borderTop: 1, borderColor: 'divider', maxHeight: '50vh', overflowY: 'auto' }}>
                    {items.map((item, index) => {
                        const title = GROUP_TITLES[item.kind];
                        const startsGroup = title && items[index - 1]?.kind !== item.kind;
                        return (
                            <Box key={item.key}>
                                {startsGroup && <ListSubheader disableSticky>{title}</ListSubheader>}
                                <ListItemButton
                                    selected={index === active}
                                    onMouseEnter={() => setActive(index)}
                                    onClick={() => choose(item)}
                                >
                                    <ListItemIcon
                                        sx={{ minWidth: 32, color: item.kind === 'ask' ? 'primary.main' : undefined }}
                                    >
                                        {item.kind === 'ask' ? (
                                            <SkaiIcon size={18} />
                                        ) : item.kind === 'project' ? (
                                            <FolderOpen size={16} />
                                        ) : (
                                            <MessageSquare size={16} />
                                        )}
                                    </ListItemIcon>
                                    <ListItemText primary={item.label} slotProps={{ primary: { noWrap: true } }} />
                                </ListItemButton>
                            </Box>
                        );
                    })}
                </List>
            )}
        </Dialog>
    );
}

export default CommandPalette;
