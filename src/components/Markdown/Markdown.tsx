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
                pre: (props) => {
                    return <pre {...props} className="sleek-scrollbar" />;
                },
                table: (props) => {
                    return (
                        <div className={`${styles.tableScroll} sleek-scrollbar`}>
                            <table {...props} />
                        </div>
                    );
                },
            }}
        />
    );
}

export default Markdown;
