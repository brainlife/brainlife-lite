import { Typography } from '@mui/material';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { markdownComponents } from './MarkdownComponents';

function Markdown({ markdown = '' }: { markdown: string | undefined }) {
    return (
        <Typography component="div" variant="body2" color="text.primary">
            <ReactMarkdown children={markdown} remarkPlugins={[remarkGfm]} components={markdownComponents} />
        </Typography>
    );
}

export default Markdown;
