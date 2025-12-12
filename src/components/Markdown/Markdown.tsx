import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import styles from './Markdown.module.css';

function Markdown({ markdown = '' }: { markdown: string | undefined }) {
    return (
        <ReactMarkdown
            children={markdown}
            remarkPlugins={[remarkGfm]}
            className={styles.markdown}
            components={{
                li: (props) => {
                    return <li {...props}>{props.children}</li>;
                },
                blockquote: (props) => {
                    return (
                        <blockquote {...props} style={{ margin: '0 !important', padding: '0 !important' }}>
                            {props.children}
                        </blockquote>
                    );
                },
                code: (props) => {
                    return (
                        <code {...props} className={styles.code}>
                            {props.children}
                        </code>
                    );
                },
            }}
        />
    );
}

export default Markdown;
