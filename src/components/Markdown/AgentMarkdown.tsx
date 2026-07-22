import { Box, Tooltip, Typography } from '@mui/material';
import { Fragment, createContext, useContext, useEffect, useMemo, useState } from 'react';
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
            <details>
                <Typography
                    component="summary"
                    variant="caption"
                    sx={{ cursor: 'pointer', color: 'grey.400', userSelect: 'none' }}
                >
                    Excerpt
                </Typography>
                <Typography
                    variant="caption"
                    component="pre"
                    className="sleek-scrollbar"
                    sx={{
                        m: 0,
                        mt: 0.5,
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
            </details>
        </Box>
    );
}

// seg keys the highlight (all pieces of a segment highlight together); pid keys the popup
// (a segment split across several spans must open only one popup, at the piece that was clicked).
interface IProvSel {
    seg: number;
    pid: number;
}

interface IProvState {
    sourceById: Map<string, IProvenanceSource>;
    hovered: number | null;
    pinned: IProvSel | null;
    setHovered: (seg: number | null) => void;
    setPinned: (sel: IProvSel | null) => void;
}

const ProvContext = createContext<IProvState | null>(null);

// Module-level so its identity is stable across AgentMarkdown re-renders: an inline renderer is a
// new component type every render, which remounts every span and its Tooltip on each hover state
// change — replaying open animations and letting the popper measure a detached anchor (0,0).
function ProvSpan({ className, children }: React.ComponentProps<'span'>) {
    const ctx = useContext(ProvContext);
    const classes = (className ?? '').split(' ');
    if (!ctx || !classes.includes('prov')) {
        return <span className={className}>{children}</span>;
    }
    const { sourceById, hovered, pinned, setHovered, setPinned } = ctx;
    const sources = classes
        .filter((c) => c.startsWith('ev-'))
        .map((c) => sourceById.get(c.slice(3)))
        .filter((s): s is IProvenanceSource => Boolean(s));
    const num = (prefix: string) => Number(classes.find((c) => c.startsWith(prefix))?.slice(prefix.length) ?? -1);
    const segId = num('seg-');
    const pid = num('pid-');
    const highlighted = hovered === segId || pinned?.seg === segId;
    const open = pinned?.pid === pid;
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
                <Box>
                    {sources.map((s) => (
                        <SourceCard key={s.id} source={s} />
                    ))}
                </Box>
            }
        >
            <Box
                component="span"
                onMouseEnter={() => setHovered(segId)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => setPinned({ seg: segId, pid })}
                sx={{
                    cursor: 'pointer',
                    borderRadius: '3px',
                    transition: 'background-color 120ms ease',
                    backgroundColor: highlighted ? 'rgba(99, 179, 237, 0.25)' : 'transparent',
                }}
            >
                {children}
            </Box>
        </Tooltip>
    );
}

function AgentMarkdown({ markdown = '', onLinkClick, provenance }: AgentMarkdownProps) {
    const [hovered, setHovered] = useState<number | null>(null);
    const [pinned, setPinned] = useState<IProvSel | null>(null);

    useEffect(() => {
        if (pinned === null) return;
        // ponytail: only one popup is open at a time, so a class check beats per-popup refs
        const inPopper = (t: EventTarget | null) => (t as Element | null)?.closest?.('.MuiTooltip-popper');
        const dismiss = (e: Event) => {
            if (inPopper(e.target)) return; // clicking or scrolling the popup itself keeps it open
            setPinned(null);
        };
        document.addEventListener('mousedown', dismiss);
        document.addEventListener('scroll', dismiss, true);
        return () => {
            document.removeEventListener('mousedown', dismiss);
            document.removeEventListener('scroll', dismiss, true);
        };
    }, [pinned]);
    const sourceById = useMemo(
        () => (provenance ? new Map(provenance.sources.map((s) => [s.id, s])) : null),
        [provenance]
    );
    const remarkPlugins: PluggableList = useMemo(
        () => (provenance ? [remarkGfm, [remarkProvenance, buildRanges(markdown, provenance.segments)]] : [remarkGfm]),
        [markdown, provenance]
    );

    // Memoized so renderer identities survive hover/pin re-renders: a new component type per render
    // makes React remount that subtree, replaying the open animation of any tooltip anchored inside.
    const components: Components = useMemo(() => {
        const c: Components = {
            table: ({ children, ...rest }) => (
                <div className={`${styles.tableScroll} sleek-scrollbar`}>
                    <table {...rest}>{children}</table>
                </div>
            ),
        };

        if (sourceById) {
            c.span = ProvSpan;
        }

        if (onLinkClick) {
            c.a = ({ href, children, ...rest }) => {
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
        return c;
    }, [sourceById, onLinkClick]);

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
