import { Box, Link, Typography } from '@mui/material';
import { createContext, useContext } from 'react';
import type { ComponentPropsWithoutRef, ElementType } from 'react';
import type { Components, ExtraProps } from 'react-markdown';

type TagProps<Tag extends keyof React.JSX.IntrinsicElements> = ComponentPropsWithoutRef<Tag> & ExtraProps;

// react-markdown hands every renderer its hast `node`; it must not reach the DOM element.
function withoutNode<Props extends ExtraProps>({ node, ...props }: Props) {
    void node;
    return props;
}

function element<Tag extends keyof React.JSX.IntrinsicElements>(Root: ElementType, tag: Tag, rootProps: object) {
    return function MarkdownElement(props: TagProps<Tag>) {
        return <Root component={tag} {...rootProps} {...withoutNode(props)} />;
    };
}

const bodyText = <Tag extends keyof React.JSX.IntrinsicElements>(tag: Tag, sx: object = {}) =>
    element(Typography, tag, { variant: 'body2', sx });

const heading = <Tag extends keyof React.JSX.IntrinsicElements>(tag: Tag, variant: 'h5' | 'h6', sx: object = {}) =>
    element(Typography, tag, { variant, sx });

const cellBorder = { border: 1, borderColor: 'divider' };
const cellLayout = { textAlign: 'left', verticalAlign: 'top' };

// Set while rendering a fenced block, so its <code> can drop the inline-code look.
const InPreContext = createContext(false);

function Pre(props: TagProps<'pre'>) {
    return (
        <InPreContext.Provider value>
            <Box
                component="pre"
                className="sleek-scrollbar"
                sx={{ my: '0.5rem', overflow: 'auto' }}
                {...withoutNode(props)}
            />
        </InPreContext.Provider>
    );
}

const inlineCodeSx = {
    bgcolor: 'surfaceMuted',
    color: 'text.primary',
    px: '0.35em',
    py: '0.1em',
    fontSize: '0.85em',
    fontFamily: 'monospace',
    borderRadius: '4px',
};
const blockCodeSx = { display: 'block', p: '0.75rem', fontSize: '0.75rem', whiteSpace: 'pre', borderRadius: 1 };

function Code(props: TagProps<'code'>) {
    const inPre = useContext(InPreContext);
    return <Box component="code" sx={[inlineCodeSx, inPre && blockCodeSx]} {...withoutNode(props)} />;
}

function Img(props: TagProps<'img'>) {
    // READMEs often link images that have moved; hide them instead of showing a broken icon
    return (
        <img
            {...withoutNode(props)}
            onError={(event) => {
                event.currentTarget.hidden = true;
            }}
        />
    );
}

// Long tables scroll sideways inside their own box instead of widening the page.
const tableScroll = (scrollSx: object, Root: ElementType, rootProps: object) =>
    function TableScroll(props: TagProps<'table'>) {
        return (
            <Box className="sleek-scrollbar" sx={scrollSx}>
                <Root component="table" {...rootProps} {...withoutNode(props)} />
            </Box>
        );
    };

// Block elements keep the UA margins they had under the stylesheet, so only the explicit ones are set.
export const markdownComponents: Components = {
    h1: heading('h1', 'h6', { mb: '1rem', pb: '0.5rem', borderBottom: 1, borderColor: 'divider' }),
    h2: heading('h2', 'h6'),
    h3: heading('h3', 'h6'),
    h4: heading('h4', 'h6'),
    h5: heading('h5', 'h5'),
    h6: heading('h6', 'h6'),
    p: bodyText('p', { mt: '1em', mb: '1rem' }),
    a: element(Link, 'a', { variant: 'body2', sx: { textDecorationColor: 'currentColor' } }),
    ul: bodyText('ul', { whiteSpace: 'normal', my: '0.25rem', pl: '1.25rem' }),
    ol: bodyText('ol', { whiteSpace: 'normal', my: '0.25rem', pl: '1.25rem' }),
    code: Code,
    pre: Pre,
    blockquote: element(Box, 'blockquote', {
        sx: { display: 'flex', py: '6px', pl: '1rem', borderLeft: '4px solid', borderColor: 'divider' },
    }),
    img: Img,
    table: tableScroll({ overflowX: 'auto', my: '0.75rem' }, Typography, {
        variant: 'body2',
        sx: { borderCollapse: 'collapse', width: 'max-content', minWidth: '100%' },
    }),
    th: element(Box, 'th', {
        sx: { ...cellBorder, ...cellLayout, p: '0.4rem 0.75rem', bgcolor: 'surfaceMuted', fontWeight: 500 },
    }),
    td: element(Box, 'td', { sx: { ...cellBorder, ...cellLayout, p: '0.4rem 0.75rem' } }),
};

// The assistant's look: sizes and spacing for chat bubbles, with no theme font set on the elements.
const agentHeading = <Tag extends keyof React.JSX.IntrinsicElements>(
    tag: Tag,
    fontSize: string,
    fontWeight: number,
    m: string,
    sx: object = {}
) => element(Box, tag, { sx: { fontSize, fontWeight, m, lineHeight: 1.3, ...sx } });

// A list inside any other list is tighter than a top-level one.
const InListContext = createContext(false);

const agentList = (tag: 'ul' | 'ol') =>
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

export const agentCodeSx = {
    bgcolor: 'surfaceMuted',
    color: 'text.primary',
    display: 'inline-block',
    p: '2px 6px',
    fontSize: '0.875rem',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    borderRadius: '4px',
};

const agentCell = { ...cellLayout, p: '8px 12px', borderTop: 1, borderColor: 'divider' };

// Reuses the document map and overrides every element whose look differs.
export const agentMarkdownComponents: Components = {
    ...markdownComponents,
    h1: agentHeading('h1', '1.25rem', 700, '1rem 0 0.35rem'),
    h2: agentHeading('h2', '1.15rem', 700, '0.9rem 0 0.3rem'),
    h3: agentHeading('h3', '1.05rem', 600, '0.8rem 0 0.25rem'),
    h4: agentHeading('h4', '1rem', 600, '0.75rem 0 0.2rem'),
    h5: agentHeading('h5', '0.95rem', 600, '0.7rem 0 0.15rem'),
    h6: agentHeading('h6', '0.9rem', 600, '0.65rem 0 0.15rem', { opacity: 0.85 }),
    p: element(Box, 'p', { sx: { fontSize: '1rem', m: '4px 0' } }),
    a: element(Link, 'a', { sx: { fontSize: '1rem', textDecorationColor: 'currentColor' } }),
    ul: agentList('ul'),
    ol: agentList('ol'),
    li: element(Box, 'li', { sx: { mb: '2px' } }),
    code: element(Box, 'code', { sx: agentCodeSx }),
    pre: element(Box, 'pre', { sx: { whiteSpace: 'pre-wrap' } }),
    blockquote: element(Box, 'blockquote', {
        sx: { display: 'flex', pl: '1rem', borderLeft: '4px solid', borderColor: 'divider' },
    }),
    hr: element(Box, 'hr', { sx: { m: '1.5rem 0' } }),
    img: 'img',
    table: tableScroll({ overflowX: 'auto', my: '0.75rem', p: '0.5rem 0.25rem' }, Box, {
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
    thead: element(Box, 'thead', { sx: { bgcolor: 'surfaceMuted' } }),
    th: element(Box, 'th', {
        sx: {
            ...agentCell,
            borderTop: 0,
            fontWeight: 600,
            color: 'text.primary',
            letterSpacing: '0.01em',
            '&:not(:first-of-type)': { borderLeft: 1, borderColor: 'divider' },
        },
    }),
    td: element(Box, 'td', {
        sx: { ...agentCell, '&:not(:first-of-type)': { borderLeft: 1, borderColor: 'divider' } },
    }),
};
