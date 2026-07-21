import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import { Pin } from 'lucide-react';
import { Fragment, createContext, useContext, useEffect, useState } from 'react';
import ReactMarkdown, { defaultUrlTransform } from 'react-markdown';
import type { Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { PluggableList } from 'unified';
import type { IProvenanceContent, IProvenanceSource } from '@/features/Assistant/contexts/AssistantContext.types';
import { buildRanges, remarkProvenance } from './provenance';
import styles from './AgentMarkdown.module.css';

const urlTransform = (url: string) => (url.startsWith('panel://') ? url : defaultUrlTransform(url));

interface AgentMarkdownProps {
    markdown: string | undefined;
    onLinkClick?: (href: string, event: React.MouseEvent<HTMLElement>) => void;
    provenance?: IProvenanceContent;
}

// "search_datasets" -> "Search Datasets"
const prettify = (s: string) =>
    s
        .replace(/_/g, ' ')
        .trim()
        .replace(/\b\w/g, (c) => c.toUpperCase());

// Tool names often repeat the server as a prefix ("brainlife_search_datasets"); drop it.
function toolLabel(source: IProvenanceSource): string {
    let name = source.tool_name;
    if (name.toLowerCase().startsWith(source.server.toLowerCase())) {
        name = name.slice(source.server.length).replace(/^[_-]+/, '') || source.tool_name;
    }
    return prettify(name);
}

function SourceCard({ source }: { source: IProvenanceSource }) {
    const params = Object.entries(source.arguments);
    return (
        <Box sx={{ p: 1.5, '& + &': { borderTop: '1px solid', borderColor: 'rgba(255, 255, 255, 0.12)' } }}>
            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75, mb: 0.75 }}>
                <Typography variant="subtitle2">{prettify(source.server)}</Typography>·
                <Typography variant="subtitle2">{toolLabel(source)}</Typography>
            </Box>
            {params.length > 0 && (
                <Box
                    component="dl"
                    sx={{
                        m: 0,
                        mb: 1,
                        display: 'grid',
                        gridTemplateColumns: 'auto 1fr',
                        columnGap: 1,
                        rowGap: 0.25,
                    }}
                >
                    {params.map(([key, value]) => (
                        <Fragment key={key}>
                            <Typography component="dt" variant="caption" sx={{ color: 'grey.400' }}>
                                {key}
                            </Typography>
                            <Typography
                                component="dd"
                                variant="caption"
                                sx={{ m: 0, fontFamily: 'monospace', wordBreak: 'break-word' }}
                            >
                                {typeof value === 'string' ? value : JSON.stringify(value)}
                            </Typography>
                        </Fragment>
                    ))}
                </Box>
            )}
            <Typography
                variant="caption"
                component="pre"
                sx={{
                    m: 0,
                    p: 1,
                    fontFamily: 'monospace',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    maxHeight: 160,
                    overflow: 'auto',
                    bgcolor: 'rgba(0, 0, 0, 0.25)',
                    border: '1px solid',
                    borderColor: 'rgba(255, 255, 255, 0.12)',
                    borderRadius: 1,
                }}
            >
                {source.excerpt}
            </Typography>
        </Box>
    );
}

function classList(className: unknown): string[] {
    if (Array.isArray(className)) return className as string[];
    if (typeof className === 'string') return className.split(' ');
    return [];
}

// seg keys the highlight (all pieces of a segment light up together); pid keys the tooltip
// (a segment split across several spans must open only one popup, at the piece under the mouse).
interface IProvSel {
    seg: number;
    pid: number;
}

interface IProvState {
    sourceById: Map<string, IProvenanceSource>;
    hovered: IProvSel | null;
    pinned: IProvSel | null;
    setHovered: (sel: IProvSel | null) => void;
    setPinned: (sel: IProvSel | null) => void;
}

const ProvContext = createContext<IProvState | null>(null);

// Module-level so its identity is stable across AgentMarkdown re-renders: an inline renderer is a
// new component type every render, which remounts every span and its Tooltip on each hover state
// change — replaying open animations and letting the popper measure a detached anchor (0,0).
function ProvSpan({ className, children }: React.ComponentProps<'span'>) {
    const ctx = useContext(ProvContext);
    const classes = classList(className);
    if (!ctx || !classes.includes('prov')) {
        return <span className={typeof className === 'string' ? className : undefined}>{children}</span>;
    }
    const { sourceById, hovered, pinned, setHovered, setPinned } = ctx;
    const sources = classes
        .filter((c) => c.startsWith('ev-'))
        .map((c) => sourceById.get(c.slice(3)))
        .filter((s): s is IProvenanceSource => Boolean(s));
    const segClass = classes.find((c) => c.startsWith('seg-'));
    const segId = segClass ? Number(segClass.slice(4)) : -1;
    const pidClass = classes.find((c) => c.startsWith('pid-'));
    const pid = pidClass ? Number(pidClass.slice(4)) : -1;
    // while a popup is pinned, hover elsewhere is inert until the pin is dismissed
    const active = pinned ? pinned.seg === segId : hovered?.seg === segId;
    const open = pinned ? pinned.pid === pid : hovered?.pid === pid;
    return (
        <Tooltip
            arrow
            placement="top"
            open={open}
            slotProps={{
                tooltip: {
                    sx: {
                        maxWidth: 420,
                        p: 0,
                        bgcolor: 'primary.main',
                        color: 'primary.contrastText',
                        boxShadow: 4,
                    },
                },
                arrow: { sx: { color: 'primary.main' } },
            }}
            title={
                <Box sx={{ position: 'relative' }}>
                    {pinned?.pid === pid && (
                        <Tooltip title="Unpin" placement="bottom">
                            <IconButton
                                size="small"
                                aria-label="Unpin"
                                onClick={() => setPinned(null)}
                                sx={{
                                    position: 'absolute',
                                    mt: 1.5,
                                    mr: 1.5,
                                    top: 0,
                                    right: 0,
                                    color: 'inherit',
                                    opacity: 0.7,
                                }}
                            >
                                <Pin size={14} />
                            </IconButton>
                        </Tooltip>
                    )}
                    {sources.map((s) => (
                        <SourceCard key={s.id} source={s} />
                    ))}
                </Box>
            }
        >
            <Box
                component="span"
                onMouseEnter={() => {
                    if (!pinned) setHovered({ seg: segId, pid });
                }}
                onMouseLeave={() => setHovered(null)}
                onClick={() => setPinned({ seg: segId, pid })}
                sx={{
                    borderRadius: '3px',
                    cursor: 'help',
                    transition: 'background-color 120ms ease',
                    backgroundColor: active ? 'rgba(99, 179, 237, 0.25)' : 'transparent',
                }}
            >
                {children}
            </Box>
        </Tooltip>
    );
}

function AgentMarkdown({ markdown = '', onLinkClick, provenance }: AgentMarkdownProps) {
    const [hovered, setHovered] = useState<IProvSel | null>(null);
    const [pinned, setPinned] = useState<IProvSel | null>(null);

    useEffect(() => {
        if (pinned === null) return;
        const onDocMouseDown = (e: MouseEvent) => {
            // ponytail: only one popup is open at a time, so a class check beats per-popup refs
            if ((e.target as Element | null)?.closest?.('.MuiTooltip-popper')) return;
            setPinned(null);
        };
        document.addEventListener('mousedown', onDocMouseDown);
        return () => document.removeEventListener('mousedown', onDocMouseDown);
    }, [pinned]);
    const sourceById = provenance ? new Map(provenance.sources.map((s) => [s.id, s])) : null;
    const remarkPlugins: PluggableList = provenance
        ? [remarkGfm, [remarkProvenance, buildRanges(markdown, provenance.segments)]]
        : [remarkGfm];

    const components: Components = {
        table: ({ children, ...rest }) => (
            <div className={`${styles.tableScroll} sleek-scrollbar`}>
                <table {...rest}>{children}</table>
            </div>
        ),
    };

    if (sourceById) {
        components.span = ProvSpan;
    }

    if (onLinkClick) {
        components.a = ({ href, children, ...rest }) => {
            if (href && href.startsWith('panel://')) {
                return (
                    <code className={styles.panelLink} onClick={(e) => onLinkClick(href, e)}>
                        {children}
                    </code>
                );
            }
            return (
                <a {...rest} href={href} onClick={(e) => onLinkClick(href || '', e)}>
                    {children}
                </a>
            );
        };
    }

    const md = (
        <ReactMarkdown
            children={markdown}
            remarkPlugins={remarkPlugins}
            urlTransform={urlTransform}
            className={styles.markdown}
            components={components}
        />
    );
    if (!sourceById) return md;
    return (
        <ProvContext.Provider value={{ sourceById, hovered, pinned, setHovered, setPinned }}>{md}</ProvContext.Provider>
    );
}

export default AgentMarkdown;
