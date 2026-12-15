import { Box, Link } from '@mui/material';
import type { SxProps, Theme } from '@mui/material';
import { createContext, useContext } from 'react';
import type { Components } from 'react-markdown';
import { cellLayoutSx, makeElement, makeScrollableTable, withoutNode } from '@/ui/Markdown/markdownComponents';
import type { TagProps } from '@/ui/Markdown/markdownComponents';

const agentCodeSx = {
    bgcolor: 'surfaceMuted',
    color: 'text.primary',
    display: 'inline-block',
    p: '2px 6px',
    fontSize: '0.875rem',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    borderRadius: '4px',
};

// A link to an assistant panel renders as a clickable code chip.
const panelLinkSx: SxProps<Theme> = [
    agentCodeSx,
    {
        fontSize: '0.7rem',
        p: '1px 5px',
        cursor: 'pointer',
        userSelect: 'none',
        bgcolor: 'primary.main',
        color: 'primary.contrastText',
        transition: 'background-color 150ms ease, color 150ms ease',
        '&:hover': { bgcolor: 'primary.dark' },
    },
];

export const AgentAnchor = makeElement(Link, 'a', { sx: { fontSize: '1rem', textDecorationColor: 'currentColor' } });

type LinkClickHandler = (href: string, event: React.MouseEvent<HTMLElement>) => void;

// Panel links open in the assistant panel; every other link reports its click and keeps its href.
export function makeLinkRenderer(onLinkClick: LinkClickHandler) {
    return function AgentLink({ href, children, ...rest }: TagProps<'a'>) {
        if (href && href.startsWith('panel://')) {
            return (
                <Box component="code" sx={panelLinkSx} onClick={(event) => onLinkClick(href, event)}>
                    {children}
                </Box>
            );
        }
        return (
            <AgentAnchor {...rest} href={href} onClick={(event) => onLinkClick(href || '', event)}>
                {children}
            </AgentAnchor>
        );
    };
}

const makeAgentHeading = <Tag extends keyof React.JSX.IntrinsicElements>(
    tag: Tag,
    fontSize: string,
    fontWeight: number,
    margin: string,
    sx: SxProps<Theme> = {}
) => makeElement(Box, tag, { sx: { fontSize, fontWeight, m: margin, lineHeight: 1.3, ...sx } });

// A list inside any other list is tighter than a top-level one.
const InListContext = createContext(false);

const makeAgentList = (tag: 'ul' | 'ol') =>
    function AgentList(props: TagProps<'ul' | 'ol'>) {
        const nested = useContext(InListContext);
        return (
            <InListContext.Provider value>
                <Box
                    component={tag}
                    sx={{
                        fontSize: '1rem',
                        whiteSpace: 'normal',
                        m: nested ? '2px 0' : '4px 0',
                        pl: nested ? '1rem' : '1.25rem',
                    }}
                    {...withoutNode(props)}
                />
            </InListContext.Provider>
        );
    };

const agentCellSx = {
    ...cellLayoutSx,
    p: '8px 12px',
    borderTop: 1,
    borderColor: 'divider',
    '&:not(:first-of-type)': { borderLeft: 1, borderColor: 'divider' },
};

// The assistant's look (chat bubbles). It shares only the building blocks with the document map:
// it sets no theme font on the elements, so text follows the bubble it sits in.
export const agentMarkdownComponents: Components = {
    h1: makeAgentHeading('h1', '1.25rem', 700, '1rem 0 0.35rem'),
    h2: makeAgentHeading('h2', '1.15rem', 700, '0.9rem 0 0.3rem'),
    h3: makeAgentHeading('h3', '1.05rem', 600, '0.8rem 0 0.25rem'),
    h4: makeAgentHeading('h4', '1rem', 600, '0.75rem 0 0.2rem'),
    h5: makeAgentHeading('h5', '0.95rem', 600, '0.7rem 0 0.15rem'),
    h6: makeAgentHeading('h6', '0.9rem', 600, '0.65rem 0 0.15rem', { opacity: 0.85 }),
    p: makeElement(Box, 'p', { sx: { fontSize: '1rem', m: '4px 0' } }),
    a: AgentAnchor,
    ul: makeAgentList('ul'),
    ol: makeAgentList('ol'),
    li: makeElement(Box, 'li', { sx: { mb: '2px' } }),
    code: makeElement(Box, 'code', { sx: agentCodeSx }),
    pre: makeElement(Box, 'pre', { sx: { whiteSpace: 'pre-wrap' } }),
    blockquote: makeElement(Box, 'blockquote', {
        sx: { display: 'flex', pl: '1rem', borderLeft: '4px solid', borderColor: 'divider' },
    }),
    hr: makeElement(Box, 'hr', { sx: { m: '1.5rem 0' } }),
    table: makeScrollableTable({ overflowX: 'auto', my: '0.75rem', p: '0.5rem 0.25rem' }, Box, {
        sx: {
            borderCollapse: 'separate',
            borderSpacing: 0,
            minWidth: '100%',
            width: 'max-content',
            fontSize: '0.875rem',
            border: 1,
            borderColor: 'divider',
            borderRadius: '6px',
            overflow: 'hidden',
        },
    }),
    thead: makeElement(Box, 'thead', { sx: { bgcolor: 'surfaceMuted' } }),
    th: makeElement(Box, 'th', {
        sx: { ...agentCellSx, borderTop: 0, fontWeight: 600, color: 'text.primary', letterSpacing: '0.01em' },
    }),
    td: makeElement(Box, 'td', { sx: agentCellSx }),
};
