import { Box, Link, Typography } from '@mui/material';
import type { SxProps, Theme, TypographyProps } from '@mui/material';
import { createContext, useContext } from 'react';
import type { ComponentPropsWithoutRef, ElementType } from 'react';
import type { Components, ExtraProps } from 'react-markdown';

export type TagProps<Tag extends keyof React.JSX.IntrinsicElements> = ComponentPropsWithoutRef<Tag> & ExtraProps;

interface IElementStyle {
    variant?: TypographyProps['variant'];
    sx?: SxProps<Theme>;
}

// react-markdown hands every renderer its hast `node`; it must not reach the DOM element.
export function withoutNode<Props extends ExtraProps>({ node, ...props }: Props) {
    void node;
    return props;
}

// Renders `tag` through a MUI component (Box, Typography, Link) with the given variant and sx.
export function makeElement<Tag extends keyof React.JSX.IntrinsicElements>(
    MuiComponent: ElementType,
    tag: Tag,
    style: IElementStyle
) {
    return function MarkdownElement(props: TagProps<Tag>) {
        return <MuiComponent component={tag} {...style} {...withoutNode(props)} />;
    };
}

// Long tables scroll sideways inside their own box instead of widening the page.
export function makeScrollableTable(scrollSx: SxProps<Theme>, MuiComponent: ElementType, tableStyle: IElementStyle) {
    return function ScrollableTable(props: TagProps<'table'>) {
        return (
            <Box className="sleek-scrollbar" sx={scrollSx}>
                <MuiComponent component="table" {...tableStyle} {...withoutNode(props)} />
            </Box>
        );
    };
}

export const cellLayoutSx = { textAlign: 'left', verticalAlign: 'top' };

const documentCellSx = { border: 1, borderColor: 'divider', ...cellLayoutSx, p: '0.4rem 0.75rem' };
const documentListStyle: IElementStyle = {
    variant: 'body2',
    sx: { whiteSpace: 'normal', my: '0.25rem', pl: '1.25rem' },
};

// Set while rendering a fenced block, so its <code> can drop the inline-code look.
const InPreContext = createContext(false);

function Pre(props: TagProps<'pre'>) {
    const { className, ...preProps } = withoutNode(props);
    return (
        <InPreContext.Provider value>
            <Box
                component="pre"
                sx={{ my: '0.5rem', overflow: 'auto' }}
                {...preProps}
                className={className ? `sleek-scrollbar ${className}` : 'sleek-scrollbar'}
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

// The document look (publication and app descriptions). Block elements keep the UA margins they had
// under the old stylesheet, so only the explicit ones are set.
export const markdownComponents: Components = {
    h1: makeElement(Typography, 'h1', {
        variant: 'h6',
        sx: { mb: '1rem', pb: '0.5rem', borderBottom: 1, borderColor: 'divider' },
    }),
    h2: makeElement(Typography, 'h2', { variant: 'h6' }),
    h3: makeElement(Typography, 'h3', { variant: 'h6' }),
    h4: makeElement(Typography, 'h4', { variant: 'h6' }),
    h5: makeElement(Typography, 'h5', { variant: 'h5' }),
    h6: makeElement(Typography, 'h6', { variant: 'h6' }),
    p: makeElement(Typography, 'p', { variant: 'body2', sx: { mt: '1em', mb: '1rem' } }),
    a: makeElement(Link, 'a', { variant: 'body2', sx: { textDecorationColor: 'currentColor' } }),
    ul: makeElement(Typography, 'ul', documentListStyle),
    ol: makeElement(Typography, 'ol', documentListStyle),
    code: Code,
    pre: Pre,
    blockquote: makeElement(Box, 'blockquote', {
        sx: { display: 'flex', py: '6px', pl: '1rem', borderLeft: '4px solid', borderColor: 'divider' },
    }),
    img: Img,
    table: makeScrollableTable({ overflowX: 'auto', my: '0.75rem' }, Typography, {
        variant: 'body2',
        sx: { borderCollapse: 'collapse', width: 'max-content', minWidth: '100%' },
    }),
    th: makeElement(Box, 'th', { sx: { ...documentCellSx, bgcolor: 'surfaceMuted', fontWeight: 500 } }),
    td: makeElement(Box, 'td', { sx: documentCellSx }),
};
