import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import styles from './Markdown.module.css';

function Markdown({ markdown = '' }: { markdown: string | undefined }) {
    return (
        <div className={styles.markdown}>
            <ReactMarkdown children={markdown} remarkPlugins={[remarkGfm]} />
        </div>
    );
}

export default Markdown;
