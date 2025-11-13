import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import styles from './AgentMarkdown.module.css';

function AgentMarkdown({ markdown = '' }: { markdown: string | undefined }) {
    return <ReactMarkdown children={markdown} remarkPlugins={[remarkGfm]} className={styles.markdown} />;
}

export default AgentMarkdown;
